import React from 'react';
import { createClient } from '@/lib/supabase/server';
import { getCurrentUserProfile } from '@/modules/profile/services';
import { getUserStreak } from '@/modules/streak/services';
import { getVocabularyStats } from '@/modules/vocabulary/services';
import { AppShell } from '@/components/layout/app-shell';

export default async function AuthenticatedAppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return <>{children}</>;
  }

  const [profile, streak, vocabStats] = await Promise.all([
    getCurrentUserProfile(),
    getUserStreak(user.id),
    getVocabularyStats(user.id),
  ]);

  return (
    <AppShell
      displayName={profile?.display_name || undefined}
      email={user.email}
      cefrLevel={profile?.estimated_level || 'A1'}
      dueWordsCount={vocabStats.dueWords}
      streak={{
        currentStreak: streak.currentStreak,
        hasStudiedToday: streak.hasStudiedToday,
      }}
    >
      {children}
    </AppShell>
  );
}
