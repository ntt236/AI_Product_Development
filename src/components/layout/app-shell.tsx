'use client';

import React, { useState, useRef, useEffect, useTransition } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  Map,
  Headphones,
  Award,
  BookMarked,
  Flame,
  Menu,
  X,
  ChevronDown,
  Target,
  Settings,
  LogOut,
  BookOpen,
  ShieldCheck,
} from 'lucide-react';
import { signOutAction } from '@/modules/auth/actions';
import { cn } from '@/lib/utils';

export interface AppShellProps {
  children: React.ReactNode;
  displayName?: string;
  email?: string;
  cefrLevel?: string;
  dueWordsCount?: number;
  isAdmin?: boolean;
  streak?: {
    currentStreak: number;
    hasStudiedToday: boolean;
  };
}

export function AppShell({
  children,
  displayName,
  email,
  cefrLevel = 'A1',
  dueWordsCount = 0,
  isAdmin = false,
  streak,
}: AppShellProps) {
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [avatarMenuOpen, setAvatarMenuOpen] = useState(false);
  const [isLoggingOut, startLogoutTransition] = useTransition();
  const avatarRef = useRef<HTMLDivElement | null>(null);

  const userName = displayName || (email ? email.split('@')[0] : 'Học viên');
  const userInitial = userName.charAt(0).toUpperCase();
  const normalizedLevel = (cefrLevel || 'A1').toUpperCase();

  // Close avatar dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (avatarRef.current && !avatarRef.current.contains(event.target as Node)) {
        setAvatarMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Close mobile drawer on route change
  useEffect(() => {
    setMobileMenuOpen(false);
    setAvatarMenuOpen(false);
  }, [pathname]);

  // Focused full-screen routes (no sidebar)
  const isFocusedRoute =
    pathname.startsWith('/onboarding') ||
    pathname.startsWith('/toeic/test/') ||
    pathname.startsWith('/assessment/test') ||
    pathname.startsWith('/daily-plan/practice/');

  if (isFocusedRoute) {
    return <div className="min-h-screen bg-[#F8FAFC] text-slate-900">{children}</div>;
  }

  const navItems = [
    {
      id: 'dashboard',
      href: '/dashboard',
      label: 'Tổng quan',
      icon: LayoutDashboard,
      isActive: pathname === '/dashboard',
    },
    {
      id: 'roadmap-plan',
      href: '/daily-plan',
      label: 'Lộ trình & Kế hoạch',
      icon: Map,
      isActive:
        pathname.startsWith('/daily-plan') || pathname.startsWith('/learning-path'),
    },
    {
      id: 'skills',
      href: '/skills',
      label: 'Luyện 4 Kỹ năng',
      icon: Headphones,
      isActive: pathname.startsWith('/skills'),
    },
    {
      id: 'toeic',
      href: '/toeic',
      label: 'Luyện thi TOEIC',
      icon: Award,
      isActive: pathname.startsWith('/toeic'),
    },
    {
      id: 'vocabulary',
      href: '/vocabulary',
      label: 'Sổ từ vựng',
      icon: BookMarked,
      badge: dueWordsCount > 0 ? dueWordsCount : undefined,
      isActive: pathname.startsWith('/vocabulary'),
    },
  ];

  const handleLogout = () => {
    startLogoutTransition(async () => {
      await signOutAction();
    });
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900 flex">
      {/* =====================================================================
          DESKTOP FIXED LEFT SIDEBAR (w-60)
          ===================================================================== */}
      <aside className="hidden lg:flex lg:flex-col lg:w-60 lg:fixed lg:inset-y-0 lg:left-0 z-40 bg-white border-r border-slate-200/90">
        {/* Brand Header */}
        <div className="h-16 px-5 flex items-center border-b border-slate-100">
          <Link
            href="/dashboard"
            className="flex items-center gap-2.5 font-bold tracking-tight text-slate-900 hover:opacity-90 transition-opacity"
          >
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#2563EB] text-white shadow-sm">
              <BookOpen className="h-4 w-4" />
            </div>
            <span className="text-base font-extrabold tracking-tight text-slate-900 whitespace-nowrap">
              EngRise
            </span>
          </Link>
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.id}
                href={item.href}
                className={cn(
                  'group flex items-center justify-between gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium whitespace-nowrap transition-all duration-150',
                  item.isActive
                    ? 'bg-blue-50 text-[#2563EB] font-semibold'
                    : 'text-slate-600 hover:bg-slate-100/80 hover:text-slate-900'
                )}
              >
                <span className="flex items-center gap-2.5 min-w-0">
                  <Icon
                    className={cn(
                      'h-4 w-4 shrink-0 transition-colors',
                      item.isActive
                        ? 'text-[#2563EB]'
                        : 'text-slate-400 group-hover:text-slate-600'
                    )}
                  />
                  <span className="truncate">{item.label}</span>
                </span>
                {item.badge !== undefined && (
                  <span className="inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 rounded-full text-[11px] font-bold bg-[#FFF7ED] text-[#EA580C] border border-orange-200/80">
                    {item.badge}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>

        {/* Secondary Sidebar Footer: Admin & Assessment */}
        <div className="p-3 border-t border-slate-100 space-y-1">
          {isAdmin && (
            <Link
              href="/admin"
              className={cn(
                'flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-semibold transition-colors whitespace-nowrap',
                pathname.startsWith('/admin')
                  ? 'bg-blue-50 text-[#2563EB]'
                  : 'text-[#2563EB] hover:bg-blue-50/70'
              )}
            >
              <ShieldCheck className="h-4 w-4 shrink-0" />
              <span>Quản trị nội dung</span>
            </Link>
          )}
          <Link
            href="/assessment"
            className={cn(
              'flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium transition-colors whitespace-nowrap',
              pathname.startsWith('/assessment')
                ? 'bg-blue-50 text-[#2563EB] font-semibold'
                : 'text-slate-500 hover:bg-slate-100 hover:text-slate-900'
            )}
          >
            <Target className="h-4 w-4 shrink-0" />
            <span>Đánh giá đầu vào</span>
          </Link>
        </div>
      </aside>

      {/* =====================================================================
          MOBILE DRAWER OVERLAY
          ===================================================================== */}
      {mobileMenuOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div
            className="fixed inset-0 bg-slate-900/30 backdrop-blur-[2px]"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="relative z-10 w-64 max-w-[80vw] bg-white h-full border-r border-slate-200 flex flex-col shadow-xl">
            <div className="h-16 px-5 flex items-center justify-between border-b border-slate-100">
              <Link
                href="/dashboard"
                className="flex items-center gap-2.5 font-bold text-slate-900"
              >
                <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#2563EB] text-white">
                  <BookOpen className="h-4 w-4" />
                </div>
                <span className="text-base font-extrabold tracking-tight">EngRise</span>
              </Link>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-900"
                aria-label="Đóng menu"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
              {navItems.map((item) => {
                const Icon = item.icon;
                return (
                  <Link
                    key={item.id}
                    href={item.href}
                    className={cn(
                      'flex items-center justify-between gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium whitespace-nowrap transition-colors',
                      item.isActive
                        ? 'bg-blue-50 text-[#2563EB] font-semibold'
                        : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                    )}
                  >
                    <span className="flex items-center gap-2.5">
                      <Icon
                        className={cn(
                          'h-4 w-4 shrink-0',
                          item.isActive ? 'text-[#2563EB]' : 'text-slate-400'
                        )}
                      />
                      <span>{item.label}</span>
                    </span>
                    {item.badge !== undefined && (
                      <span className="inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 rounded-full text-[11px] font-bold bg-[#FFF7ED] text-[#EA580C] border border-orange-200/80">
                        {item.badge}
                      </span>
                    )}
                  </Link>
                );
              })}
            </nav>

            <div className="p-3 border-t border-slate-100 space-y-1">
              {isAdmin && (
                <Link
                  href="/admin"
                  className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-semibold text-[#2563EB] hover:bg-blue-50"
                >
                  <ShieldCheck className="h-4 w-4" />
                  <span>Quản trị nội dung</span>
                </Link>
              )}
              <Link
                href="/assessment"
                className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-900"
              >
                <Target className="h-4 w-4 text-slate-400" />
                <span>Đánh giá đầu vào</span>
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                disabled={isLoggingOut}
                className="w-full flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-red-600 hover:bg-red-50 transition-colors"
              >
                <LogOut className="h-4 w-4" />
                <span>{isLoggingOut ? 'Đang đăng xuất...' : 'Đăng xuất'}</span>
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* =====================================================================
          MAIN CONTENT AREA (offset by w-60 on desktop)
          ===================================================================== */}
      <div className="flex-1 flex flex-col min-w-0 lg:pl-60">
        {/* Clean Top Header Bar */}
        <header className="sticky top-0 z-30 h-16 bg-white/90 backdrop-blur-md border-b border-slate-200/90 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
          {/* Left: Mobile Menu Button + Brand on mobile */}
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
              aria-label="Mở menu điều hướng"
            >
              <Menu className="h-5 w-5" />
            </button>
            <Link
              href="/dashboard"
              className="lg:hidden flex items-center gap-2 font-bold text-slate-900"
            >
              <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#2563EB] text-white">
                <BookOpen className="h-4 w-4" />
              </div>
              <span className="text-sm font-extrabold">EngRise</span>
            </Link>
          </div>

          {/* Right: Streak Badge + CEFR Badge + Avatar Dropdown */}
          <div className="flex items-center gap-2.5 sm:gap-3 ml-auto">
            {/* Streak Badge */}
            {streak !== undefined && (
              <Link
                href="/dashboard"
                title={
                  streak.hasStudiedToday
                    ? `Chuỗi ${streak.currentStreak} ngày học liên tiếp (Đã học hôm nay)`
                    : `Chuỗi ${streak.currentStreak} ngày học liên tiếp (Chưa học hôm nay)`
                }
                className={cn(
                  'inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold whitespace-nowrap transition-colors border',
                  streak.hasStudiedToday || streak.currentStreak > 0
                    ? 'bg-[#FFF7ED] text-[#EA580C] border-orange-200/90 hover:bg-orange-100/70'
                    : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                )}
              >
                <Flame
                  className={cn(
                    'h-3.5 w-3.5',
                    streak.hasStudiedToday
                      ? 'text-[#EA580C] fill-[#EA580C]'
                      : streak.currentStreak > 0
                      ? 'text-[#EA580C]'
                      : 'text-slate-400'
                  )}
                />
                <span>{streak.currentStreak} ngày</span>
              </Link>
            )}

            {/* CEFR Badge */}
            <Link
              href="/assessment"
              title="Trình độ CEFR hiện tại"
              className="inline-flex items-center rounded-full px-3 py-1.5 text-xs font-semibold whitespace-nowrap bg-blue-50 text-[#2563EB] border border-blue-200/80 hover:bg-blue-100/70 transition-colors"
            >
              CEFR {normalizedLevel}
            </Link>

            {/* Avatar Dropdown Menu */}
            <div className="relative" ref={avatarRef}>
              <button
                type="button"
                onClick={() => setAvatarMenuOpen((prev) => !prev)}
                className="flex items-center gap-2 rounded-full pl-1.5 pr-2.5 py-1 border border-slate-200 bg-white hover:bg-slate-50 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]"
                aria-expanded={avatarMenuOpen}
                aria-haspopup="menu"
              >
                <div className="flex h-7 w-7 items-center justify-center rounded-full bg-blue-50 text-[#2563EB] font-bold text-xs border border-blue-200/80">
                  {userInitial}
                </div>
                <span className="hidden sm:inline text-xs font-semibold text-slate-800 max-w-[110px] truncate">
                  {userName}
                </span>
                <ChevronDown className="h-3.5 w-3.5 text-slate-400" />
              </button>

              {avatarMenuOpen && (
                <div
                  role="menu"
                  className="absolute right-0 mt-2 w-56 rounded-2xl bg-white border border-slate-200/90 shadow-lg shadow-slate-900/5 py-1.5 z-50"
                >
                  <div className="px-3.5 py-2.5 border-b border-slate-100">
                    <p className="text-sm font-semibold text-slate-900 truncate">{userName}</p>
                    <p className="text-xs text-slate-500 truncate">{email || 'Học viên'}</p>
                  </div>

                  <div className="py-1">
                    <Link
                      href="/assessment"
                      role="menuitem"
                      className="flex items-center gap-2.5 px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 hover:text-slate-900"
                    >
                      <Target className="h-4 w-4 text-slate-400" />
                      <span>Đánh giá đầu vào</span>
                    </Link>
                    <Link
                      href="/onboarding"
                      role="menuitem"
                      className="flex items-center gap-2.5 px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 hover:text-slate-900"
                    >
                      <Settings className="h-4 w-4 text-slate-400" />
                      <span>Mục tiêu &amp; Lịch học</span>
                    </Link>
                  </div>

                  <div className="pt-1 border-t border-slate-100">
                    <button
                      type="button"
                      role="menuitem"
                      onClick={handleLogout}
                      disabled={isLoggingOut}
                      className="w-full flex items-center gap-2.5 px-3.5 py-2 text-xs font-medium text-red-600 hover:bg-red-50 transition-colors"
                    >
                      <LogOut className="h-4 w-4" />
                      <span>{isLoggingOut ? 'Đang đăng xuất...' : 'Đăng xuất'}</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Page Content */}
        <div className="flex-1 w-full">{children}</div>
      </div>
    </div>
  );
}
