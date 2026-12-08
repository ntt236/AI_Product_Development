import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { getCurrentUserProfile } from '@/modules/profile/services';
import { getToeicResult } from '@/modules/toeic/services';
import { ResultView } from './result-view';

export const metadata = {
  title: 'Bảng điểm & Đánh giá năng lực TOEIC — EngRise',
  description: 'Báo cáo chi tiết kết quả thi thử TOEIC, quy đổi điểm 10–990 và phân tích điểm yếu.',
};

interface ToeicResultPageProps {
  params: Promise<{
    attemptId: string;
  }>;
}

export default async function ToeicResultPage({ params }: ToeicResultPageProps) {
  const { attemptId } = await params;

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

  const result = await getToeicResult(user.id, attemptId);
  if (!result) {
    redirect('/toeic');
  }

  return (
    <main className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-7 pb-16">
      <ResultView resultView={result} />
    </main>
  );
}
