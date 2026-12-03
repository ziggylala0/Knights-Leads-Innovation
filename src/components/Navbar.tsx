import { Menu, Moon, Sun, X } from 'lucide-react';
import { useState } from 'react';
import type { UserProfile } from '../types/app';

interface NavbarProps {
  user: UserProfile | null;
  theme: 'dark' | 'light';
  onToggleTheme: () => void;
  onOpenPortal: () => void;
}

export function Navbar({ user, theme, onToggleTheme, onOpenPortal }: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems = [
    { label: 'Services', href: '#services' },
    { label: 'Why Us', href: '#why-us' },
    { label: 'How It Works', href: '#process' },
    { label: 'Copy Trading', href: '#offers' },
    { label: 'FAQ', href: '#faq' },
    { label: 'Inquire', href: '#contact' },
  ];

  const portalLabel = user
    ? user.fullName.split(' ')[0] || 'My Account'
    : 'Register Now';

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/90 backdrop-blur-xl transition-colors duration-200 dark:border-white/[0.08] dark:bg-[#060C16]/90">
      <div className="mx-auto flex h-[84px] max-w-[1200px] items-center justify-between gap-2 px-5 sm:h-[98px] sm:gap-4 sm:px-8 lg:h-[106px] lg:gap-5">
        <a
          href="#top"
          aria-label="Knights Lead Innovation Home"
          className="ml-0.5 inline-flex min-w-0 shrink-0 items-center gap-2.5 rounded-xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#F2CE73] sm:ml-1.5 sm:gap-3.5"
        >
          <img
            src="/logo.jpg"
            alt="Knights Lead Innovation emblem"
            className="h-[60px] w-auto shrink-0 rounded-xl border border-amber-500/35 bg-[#020917] object-contain shadow-md brightness-[1.05] contrast-[1.06] sm:h-[76px] lg:h-[84px] dark:border-[#F2CE73]/35"
          />
          <span className="flex flex-col leading-none">
            <span className="font-display text-[11px] font-bold tracking-[0.06em] uppercase whitespace-nowrap bg-gradient-to-b from-[#B57B10] via-[#996306] to-[#734702] bg-clip-text text-transparent min-[390px]:text-[13px] sm:text-[15px] lg:text-base dark:from-[#FCE596] dark:via-[#EAC055] dark:to-[#C68A1E]">
              Knights Lead
            </span>
            <span className="mt-1 font-display text-[9px] font-semibold tracking-[0.24em] uppercase whitespace-nowrap text-[#15803D] min-[390px]:text-[10px] sm:text-xs dark:text-[#34D06B]">
              Innovation
            </span>
          </span>
        </a>

        <nav
          aria-label="Primary navigation"
          className="hidden items-center gap-3 rounded-xl border border-slate-200 bg-slate-100/80 px-3 py-2 dark:border-white/[0.08] dark:bg-[#0B1220]/70 lg:flex xl:gap-5 xl:px-5"
        >
          {navItems.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className={`shrink-0 whitespace-nowrap text-sm font-medium transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#F2CE73] ${
                item.href === '#contact'
                  ? 'font-semibold text-emerald-700 hover:text-emerald-800 dark:text-[#5CD487] dark:hover:text-[#7de0a0]'
                  : 'text-slate-700 hover:text-amber-700 dark:text-slate-300 dark:hover:text-[#F2CE73]'
              }`}
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2.5">
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            className="inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-slate-200 bg-slate-100 text-slate-700 transition-colors duration-150 hover:border-amber-600/40 hover:text-amber-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F2CE73] sm:h-10 sm:w-10 dark:border-white/10 dark:bg-[#0B1220] dark:text-slate-200 dark:hover:border-[#F2CE73]/50 dark:hover:text-[#F2CE73]"
          >
            {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>

          <button
            type="button"
            onClick={onOpenPortal}
            className="inline-flex min-h-[36px] max-w-[130px] shrink-0 cursor-pointer items-center justify-center truncate whitespace-nowrap rounded-lg bg-[#F2CE73] px-3 py-1.5 text-xs font-semibold text-[#060C16] transition-colors duration-150 hover:bg-[#e5be5e] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F2CE73] sm:min-h-[40px] sm:max-w-none sm:px-4 sm:py-2 sm:text-sm"
          >
            {user ? (
              portalLabel
            ) : (
              <>
                <span className="min-[380px]:hidden">Register</span>
                <span className="hidden min-[380px]:inline">Register Now</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-slate-100 text-[#060C16] sm:h-10 sm:w-10 dark:border-white/10 dark:bg-[#0B1220] dark:text-[#F8FAFC] lg:hidden"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <nav
          aria-label="Mobile navigation"
          className="border-t border-slate-200 bg-white px-4 py-4 dark:border-white/[0.08] dark:bg-[#060C16] lg:hidden"
        >
          <div className="flex flex-col gap-1">
            {navItems.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={`rounded-lg px-3 py-2.5 text-sm font-medium transition-colors hover:bg-slate-100 dark:hover:bg-white/[0.04] ${
                  item.href === '#contact'
                    ? 'font-semibold text-emerald-700 dark:text-[#5CD487]'
                    : 'text-slate-700 hover:text-amber-700 dark:text-slate-200 dark:hover:text-[#F2CE73]'
                }`}
              >
                {item.href === '#contact' ? 'Send Inquiry / WhatsApp' : item.label}
              </a>
            ))}
          </div>
        </nav>
      )}
    </header>
  );
}
