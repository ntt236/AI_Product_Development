import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { getCurrentUserProfile } from '@/modules/profile/services';
import { getSkillsCatalog } from '@/modules/skills/services';
import { SkillsView } from './skills-view';

export const metadata = {
  title: 'Luyện 4 Kỹ năng — EngRise',
  description: 'Luyện tập toàn diện 4 kỹ năng Listening, Reading, Writing, Speaking.',
};

export default async function SkillsPage() {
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

  const catalog = await getSkillsCatalog();

  return (
    <main className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-7 pb-16">
      <SkillsView catalog={catalog} />
    </main>
  );
}
