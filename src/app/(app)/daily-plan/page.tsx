import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { getCurrentUserProfile } from '@/modules/profile/services';
import { getOrCreateTodayDailyPlan } from '@/modules/daily-plan/services';
import { RoadmapTabs } from '@/components/layout/roadmap-tabs';
import { DailyPlanView } from './daily-plan-view';

export const metadata = {
  title: 'Lộ trình & Kế hoạch hôm nay — EngRise',
  description: 'Theo dõi nhiệm vụ, làm bài tập và ghi nhận tiến độ hàng ngày',
};

export default async function DailyPlanPage() {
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

  const planResult = await getOrCreateTodayDailyPlan(user.id);

  return (
    <main className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-7 pb-16">
      <RoadmapTabs active="daily-plan" />
      <DailyPlanView
        initialPlan={planResult.plan || null}
        error={planResult.error}
        userName={profile.display_name || user.email?.split('@')[0] || 'Học viên'}
      />
    </main>
  );
}
