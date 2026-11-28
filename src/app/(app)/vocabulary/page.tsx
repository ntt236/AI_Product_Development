import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { getCurrentUserProfile } from '@/modules/profile/services';
import {
  getCuratedVocabularyList,
  getDueVocabularyList,
  getUserVocabularyList,
  getVocabularyStats,
} from '@/modules/vocabulary/services';
import { VocabularyView } from './vocabulary-view';

export const metadata = {
  title: 'Sổ từ vựng & Ôn tập — EngRise',
  description: 'Quản lý sổ từ vựng cá nhân, củng cố phản xạ và lịch ôn tập giãn cách.',
};

export default async function VocabularyPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect('/login');
  }

  const profile = await getCurrentUserProfile();
  if (!profile?.onboarding_completed_at) {
    redirect('/onboarding');
  }

  const curated = getCuratedVocabularyList();
  const [notebook, dueList, stats] = await Promise.all([
    getUserVocabularyList(user.id),
    getDueVocabularyList(user.id),
    getVocabularyStats(user.id),
  ]);

  return (
    <main className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-7 pb-16">
      <VocabularyView
        initialCurated={curated}
        initialNotebook={notebook}
        initialDue={dueList}
        initialStats={stats}
      />
    </main>
  );
}
