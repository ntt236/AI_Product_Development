import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { getCurrentUserProfile } from '@/modules/profile/services';
import { getUserLearningPath, getLearnerProfileSummary } from '@/modules/learning-path/services';
import { RoadmapTabs } from '@/components/layout/roadmap-tabs';
import { LearningPathView } from './learning-path-view';

export const metadata = {
  title: 'Lộ trình 3 Milestones — EngRise',
  description: 'Khung 3 Milestones theo trình độ và mục tiêu người học',
};

export default async function LearningPathPage() {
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

  const learningPathData = await getUserLearningPath(user.id);
  const learnerProfileSummary =
    learningPathData.profile || (await getLearnerProfileSummary(user.id));

  return (
    <main className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-7 pb-16">
      <RoadmapTabs active="learning-path" />
      <LearningPathView
        initialPath={learningPathData.path}
        initialItems={learningPathData.items}
        initialVersions={learningPathData.versions}
        profile={learnerProfileSummary}
      />
    </main>
  );
}
