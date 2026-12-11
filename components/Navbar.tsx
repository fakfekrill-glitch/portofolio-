'use client';

import { useState, useEffect, useSyncExternalStore } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useTheme } from 'next-themes';
import { motion, AnimatePresence } from 'framer-motion';
import { Moon, Sun, Shield, Menu, X, Cpu } from 'lucide-react';

const emptySubscribe = () => () => {};

export default function Navbar() {
  const pathname = usePathname();
  const isHome = pathname === '/';
  const { resolvedTheme, setTheme } = useTheme();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState<string>('about');
  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );

  const navLinks = [
    { label: 'About', href: isHome ? '#about' : '/#about', id: 'about' },
    { label: 'Stack', href: isHome ? '#arsenal' : '/#arsenal', id: 'arsenal' },
    { label: 'Projects', href: isHome ? '#projects' : '/#projects', id: 'projects' },
    { label: 'Certificates', href: isHome ? '#certificates' : '/#certificates', id: 'certificates' },
    { label: 'Contact', href: isHome ? '#contact' : '/#contact', id: 'contact' },
  ];

  // Track active section with IntersectionObserver on home route
  useEffect(() => {
    if (!isHome) return;

    const sections = ['about', 'arsenal', 'projects', 'certificates', 'contact']
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null);

    if (sections.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActiveSection(entry.target.id);
          }
        }
      },
      { rootMargin: '-35% 0px -55% 0px', threshold: 0.01 }
    );

    sections.forEach((sec) => observer.observe(sec));
    return () => observer.disconnect();
  }, [isHome]);

  // Escape closes mobile navigation menu (R-32)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && mobileMenuOpen) {
        setMobileMenuOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileMenuOpen]);

  const isDark = !mounted || resolvedTheme === 'dark';

  return (
    <header className="fixed top-0 left-0 right-0 z-40 px-3 sm:px-6 pt-2.5 sm:pt-4 pointer-events-none">
      <div className="max-w-7xl mx-auto h-14 sm:h-16 px-3 sm:px-5 rounded-2xl bg-white/90 dark:bg-slate-900/90 backdrop-blur-xl border border-slate-300 dark:border-slate-700/80 shadow-lg flex items-center justify-between gap-2 relative pointer-events-auto transition-colors duration-200">
        {/* Brand Mark: PeterMandi */}
        <Link href="/" className="flex items-center gap-2 sm:gap-2.5 group rounded-lg py-1 pr-1 min-w-0 shrink">
          <div className="p-1.5 sm:p-2 rounded-xl bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-700/30 dark:border-emerald-500/40 text-emerald-700 dark:text-emerald-400 group-hover:bg-emerald-100 dark:group-hover:bg-emerald-500/20 transition-colors shrink-0">
            <Cpu className="w-4 h-4 sm:w-4.5 sm:h-4.5" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 sm:gap-2">
              <span className="font-mono font-extrabold text-sm sm:text-base tracking-tight text-slate-900 dark:text-white group-hover:text-emerald-700 dark:group-hover:text-emerald-400 transition-colors truncate">
                Peter<span className="text-emerald-700 dark:text-emerald-400">Mandi</span>
              </span>
              <span className="hidden min-[410px]:inline-block px-1.5 py-0.5 rounded text-[10px] font-mono font-semibold bg-slate-100 dark:bg-slate-950 text-emerald-800 dark:text-emerald-400 border border-emerald-700/30 dark:border-emerald-500/30 lowercase shrink-0">
                vayu
              </span>
            </div>
            <p className="hidden sm:block text-[11px] font-mono text-slate-600 dark:text-slate-400 -mt-0.5 truncate">
              Dalu Raziq · Qualcomm SM8150
            </p>
          </div>
        </Link>

        {/* Desktop Navigation */}
        <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-2 shrink-0">
          <ul className="flex items-center gap-1 text-xs font-mono bg-slate-100 dark:bg-slate-950 p-1 rounded-xl border border-slate-300 dark:border-slate-700/80">
            {navLinks.map((link) => {
              const isActive = isHome && activeSection === link.id;
              return (
                <li key={link.label}>
                  <Link
                    href={link.href}
                    className={`px-3 py-1.5 rounded-lg transition-colors inline-block font-semibold ${
                      isActive
                        ? 'bg-emerald-700 text-white dark:bg-emerald-500 dark:text-slate-950'
                        : 'text-slate-700 dark:text-slate-300 hover:text-emerald-700 dark:hover:text-emerald-400 hover:bg-white dark:hover:bg-slate-800'
                    }`}
                  >
                    {link.label}
                  </Link>
                </li>
              );
            })}
          </ul>

          <div className="h-5 w-px bg-slate-300 dark:bg-slate-700 mx-1" aria-hidden="true" />

          {/* Admin Dashboard Entry */}
          <Link
            href="/admin"
            className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-mono font-semibold border transition-colors min-h-[38px] ${
              !isHome
                ? 'bg-emerald-700 text-white border-emerald-700 dark:bg-emerald-500 dark:text-slate-950 dark:border-emerald-500 font-bold'
                : 'bg-white dark:bg-slate-950 hover:bg-slate-100 dark:hover:bg-slate-800 border-slate-500 dark:border-slate-600 text-slate-800 dark:text-slate-200 hover:text-emerald-700 dark:hover:text-emerald-400'
            }`}
          >
            <Shield className={`w-3.5 h-3.5 ${!isHome ? 'text-current' : 'text-emerald-700 dark:text-emerald-400'}`} aria-hidden="true" />
            <span>Admin</span>
          </Link>

          {/* Working Theme Toggle */}
          <button
            type="button"
            onClick={() => setTheme(isDark ? 'light' : 'dark')}
            aria-label={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
            title={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
            className="p-2.5 rounded-xl bg-white dark:bg-slate-950 border border-slate-500 dark:border-slate-600 text-slate-700 dark:text-slate-200 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors min-w-[38px] min-h-[38px] flex items-center justify-center"
          >
            {isDark ? <Sun className="w-4 h-4" aria-hidden="true" /> : <Moon className="w-4 h-4" aria-hidden="true" />}
          </button>
        </nav>

        {/* Mobile Actions (Minimum 44x44px tap targets) */}
        <div className="flex md:hidden items-center gap-1.5 shrink-0">
          <Link
            href="/admin"
            aria-label="Open Admin Dashboard"
            className={`w-11 h-11 rounded-xl border flex items-center justify-center transition-colors ${
              !isHome
                ? 'bg-emerald-700 border-emerald-700 text-white dark:bg-emerald-500 dark:border-emerald-500 dark:text-slate-950'
                : 'bg-slate-100 dark:bg-slate-950 border-slate-400 dark:border-slate-600 text-emerald-700 dark:text-emerald-400 hover:bg-slate-200 dark:hover:bg-slate-800'
            }`}
          >
            <Shield className="w-4 h-4" aria-hidden="true" />
          </Link>
          <button
            type="button"
            onClick={() => setTheme(isDark ? 'light' : 'dark')}
            aria-label={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
            className="w-11 h-11 rounded-xl bg-slate-100 dark:bg-slate-950 border border-slate-400 dark:border-slate-600 text-slate-700 dark:text-slate-200 flex items-center justify-center hover:bg-slate-200 dark:hover:bg-slate-800 transition-colors"
          >
            {isDark ? <Sun className="w-4 h-4" aria-hidden="true" /> : <Moon className="w-4 h-4" aria-hidden="true" />}
          </button>
          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileMenuOpen}
            className="h-11 px-2.5 rounded-xl bg-slate-100 dark:bg-slate-950 border border-slate-400 dark:border-slate-600 text-slate-800 dark:text-slate-200 flex items-center gap-1 text-xs font-mono font-semibold hover:bg-slate-200 dark:hover:bg-slate-800 transition-colors"
          >
            {mobileMenuOpen ? <X className="w-4 h-4" aria-hidden="true" /> : <Menu className="w-4 h-4" aria-hidden="true" />}
            <span>Menu</span>
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.nav
            aria-label="Mobile navigation"
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            className="md:hidden max-w-7xl mx-auto mt-2 pointer-events-auto bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-2xl p-4 shadow-2xl space-y-3"
          >
            <ul className="space-y-1 text-sm font-mono">
              {navLinks.map((link, idx) => (
                <li key={link.label}>
                  <Link
                    href={link.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center justify-between px-3.5 py-2.5 rounded-xl text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-emerald-700 dark:hover:text-emerald-400 transition-colors min-h-[44px]"
                  >
                    <span className="font-semibold">{link.label}</span>
                    <span className="text-xs text-slate-600 dark:text-slate-400 font-mono">0{idx + 1}</span>
                  </Link>
                </li>
              ))}
            </ul>
            <div className="pt-2 border-t border-slate-200 dark:border-slate-800">
              <Link
                href="/admin"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center justify-center gap-2 w-full py-3 rounded-xl text-xs font-mono bg-emerald-700 hover:bg-emerald-800 dark:bg-emerald-500 dark:hover:bg-emerald-400 text-white dark:text-slate-950 font-bold min-h-[44px] transition-colors"
              >
                <Shield className="w-4 h-4" aria-hidden="true" />
                <span>Open Admin Dashboard</span>
              </Link>
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
