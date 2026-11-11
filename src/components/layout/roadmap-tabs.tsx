'use client';

import React from 'react';
import Link from 'next/link';
import { CalendarCheck, Compass } from 'lucide-react';
import { cn } from '@/lib/utils';

interface RoadmapTabsProps {
  active: 'daily-plan' | 'learning-path';
}

export function RoadmapTabs({ active }: RoadmapTabsProps) {
  return (
    <div className="inline-flex items-center p-1 rounded-xl bg-slate-100 border border-slate-200/90 mb-6">
      <Link
        href="/daily-plan"
        className={cn(
          'inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold whitespace-nowrap transition-all',
          active === 'daily-plan'
            ? 'bg-white text-[#2563EB] shadow-sm'
            : 'text-slate-600 hover:text-slate-900'
        )}
      >
        <CalendarCheck className="h-4 w-4" />
        <span>Kế hoạch hôm nay</span>
      </Link>
      <Link
        href="/learning-path"
        className={cn(
          'inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold whitespace-nowrap transition-all',
          active === 'learning-path'
            ? 'bg-white text-[#2563EB] shadow-sm'
            : 'text-slate-600 hover:text-slate-900'
        )}
      >
        <Compass className="h-4 w-4" />
        <span>Lộ trình 3 Milestones</span>
      </Link>
    </div>
  );
}
