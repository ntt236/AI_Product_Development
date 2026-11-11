'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowLeft, BookOpen, Flame } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface NavbarProps {
  displayName?: string;
  email?: string;
  activePath?: 'dashboard' | 'daily-plan' | 'learning-path' | 'assessment' | 'vocabulary' | 'skills' | 'toeic';
  streak?: {
    currentStreak: number;
    hasStudiedToday: boolean;
  };
  backHref?: string;
  backLabel?: string;
}

/**
 * Lightweight Light Editorial header for focused full-screen flows (Practice, Tests).
 * Main app navigation is handled by AppShell (fixed left sidebar + top bar).
 */
export function Navbar({
  streak,
  backHref = '/daily-plan',
  backLabel = 'Quay lại Kế hoạch ngày',
}: NavbarProps) {
  return (
    <header className="sticky top-0 z-40 w-full border-b border-slate-200/90 bg-white/95 backdrop-blur-md">
      <div className="max-w-5xl mx-auto flex h-14 items-center justify-between px-4 sm:px-6">
        <div className="flex items-center gap-3">
          <Link
            href={backHref}
            className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-100 hover:text-slate-900 transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>{backLabel}</span>
          </Link>
        </div>

        <div className="flex items-center gap-3">
          <Link href="/dashboard" className="hidden sm:flex items-center gap-2 text-slate-900 font-bold text-sm">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#2563EB] text-white">
              <BookOpen className="h-3.5 w-3.5" />
            </span>
            <span>EngRise</span>
          </Link>

          {streak !== undefined && (
            <span
              className={cn(
                'inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold border',
                streak.hasStudiedToday || streak.currentStreak > 0
                  ? 'border-orange-200 bg-[#FFF7ED] text-[#EA580C]'
                  : 'border-slate-200 bg-slate-50 text-slate-600'
              )}
            >
              <Flame
                className={cn(
                  'h-3.5 w-3.5',
                  streak.hasStudiedToday ? 'text-[#EA580C] fill-[#EA580C]' : 'text-slate-400'
                )}
              />
              <span>{streak.currentStreak} ngày</span>
            </span>
          )}
        </div>
      </div>
    </header>
  );
}
