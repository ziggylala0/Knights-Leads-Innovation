import { motion, MotionConfig } from 'motion/react';
import { useCallback, useEffect, useState } from 'react';
import { AdminPortalModal } from './components/AdminPortalModal';
import { ClientPortalModal } from './components/ClientPortalModal';
import { FaqAndContact } from './components/FaqAndContact';
import { Footer } from './components/Footer';
import { HeroShowcase } from './components/HeroShowcase';
import { Navbar } from './components/Navbar';
import { NewsletterSection } from './components/NewsletterSection';
import { ProcessAndOffers } from './components/ProcessAndOffers';
import { ServicesSection } from './components/ServicesSection';
import { WhatsAppFab } from './components/WhatsAppFab';
import type { InquiryRecord, UserProfile } from './types/app';

const sectionRevealProps = {
  initial: { opacity: 0, y: 28 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, amount: 0.08 as const },
  transition: { duration: 0.5, ease: [0.16, 1, 0.3, 1] as const },
};

export default function App() {
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');
  const [authToken, setAuthToken] = useState<string | null>(null);
  const [user, setUser] = useState<UserProfile | null>(null);
  const [inquiries, setInquiries] = useState<InquiryRecord[]>([]);
  const [inquiriesLoading, setInquiriesLoading] = useState(false);

  const [portalOpen, setPortalOpen] = useState(false);
  const [adminOpen, setAdminOpen] = useState(false);
  const [preselectedService, setPreselectedService] = useState('');
  const [preselectedMessage, setPreselectedMessage] = useState('');

  useEffect(() => {
    const syncAdminRoute = () => {
      if (window.location.hash === '#admin' || window.location.pathname === '/admin') {
        setAdminOpen(true);
      }
    };

    const handleOwnerShortcut = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isTyping =
        target?.tagName === 'INPUT' ||
        target?.tagName === 'TEXTAREA' ||
        target?.tagName === 'SELECT' ||
        target?.isContentEditable;
      if (isTyping) return;

      if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === 'a') {
        e.preventDefault();
        setAdminOpen(true);
      }
    };

    syncAdminRoute();
    window.addEventListener('hashchange', syncAdminRoute);
    window.addEventListener('popstate', syncAdminRoute);
    window.addEventListener('keydown', handleOwnerShortcut);
    return () => {
      window.removeEventListener('hashchange', syncAdminRoute);
      window.removeEventListener('popstate', syncAdminRoute);
      window.removeEventListener('keydown', handleOwnerShortcut);
    };
  }, []);

  const handleCloseAdmin = () => {
    setAdminOpen(false);
    if (window.location.hash === '#admin' || window.location.pathname === '/admin') {
      window.history.replaceState(null, '', '/');
    }
  };

  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle('dark', theme === 'dark');
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute('content', theme === 'dark' ? '#060C16' : '#F8FAFC');
    }
  }, [theme]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  const fetchInquiries = useCallback(async (token: string) => {
    setInquiriesLoading(true);
    try {
      const res = await fetch('/api/inquiries', {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const data = (await res.json()) as { inquiries?: InquiryRecord[] };
        setInquiries(data.inquiries ?? []);
      }
    } catch {
      // Ignore transient load error
    } finally {
      setInquiriesLoading(false);
    }
  }, []);

  useEffect(() => {
    if (authToken) {
      void fetchInquiries(authToken);
    } else {
      setInquiries([]);
    }
  }, [authToken, fetchInquiries]);

  const handleAuthSuccess = (token: string, loggedInUser: UserProfile) => {
    setAuthToken(token);
    setUser(loggedInUser);
  };

  const handleLogout = async () => {
    if (authToken) {
      try {
        await fetch('/api/auth/logout', {
          method: 'POST',
          headers: { Authorization: `Bearer ${authToken}` },
        });
      } catch {
        // Proceed with local session clear
      }
    }
    setAuthToken(null);
    setUser(null);
    setInquiries([]);
    setPortalOpen(false);
  };

  const handleSelectService = (serviceValue: string) => {
    setPreselectedService(serviceValue);
  };

  const handleSelectCopyTier = (tierName: string, minDeposit: string) => {
    setPreselectedService('Copy Trading');
    setPreselectedMessage(
      `I am interested in the ${tierName} copy-trading tier (${minDeposit} minimum deposit).`
    );
  };

  const handleInquiryCreated = (inquiry: InquiryRecord) => {
    if (user) {
      setInquiries((prev) => [inquiry, ...prev]);
    }
  };

  const handleInquiryDeleted = (id: number) => {
    setInquiries((prev) => prev.filter((item) => item.id !== id));
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen overflow-x-clip bg-[#F8FAFC] text-[#060C16] transition-colors duration-200 dark:bg-[#060C16] dark:text-[#F8FAFC]">
        <Navbar
          user={user}
          theme={theme}
          onToggleTheme={toggleTheme}
          onOpenPortal={() => setPortalOpen(true)}
        />

        <main>
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          >
            <HeroShowcase theme={theme} onSelectService={handleSelectService} />
          </motion.div>

          <motion.div {...sectionRevealProps}>
            <ServicesSection onSelectService={handleSelectService} />
          </motion.div>

          <motion.div {...sectionRevealProps}>
            <ProcessAndOffers onSelectCopyTier={handleSelectCopyTier} />
          </motion.div>

          <motion.div {...sectionRevealProps}>
            <FaqAndContact
              authToken={authToken}
              user={user}
              preselectedService={preselectedService}
              preselectedMessage={preselectedMessage}
              onInquiryCreated={handleInquiryCreated}
              onOpenPortal={() => setPortalOpen(true)}
            />
          </motion.div>

          <motion.div {...sectionRevealProps}>
            <NewsletterSection user={user} />
          </motion.div>
        </main>

        <motion.div {...sectionRevealProps}>
          <Footer />
        </motion.div>

        <WhatsAppFab />

        <ClientPortalModal
          open={portalOpen}
          onClose={() => setPortalOpen(false)}
          authToken={authToken}
          user={user}
          inquiries={inquiries}
          inquiriesLoading={inquiriesLoading}
          onAuthSuccess={handleAuthSuccess}
          onProfileUpdated={setUser}
          onInquiryDeleted={handleInquiryDeleted}
          onLogout={() => void handleLogout()}
        />

        <AdminPortalModal open={adminOpen} onClose={handleCloseAdmin} />
      </div>
    </MotionConfig>
  );
}
