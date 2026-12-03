import { redirect } from 'next/navigation';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/server';
import { startOrResumePlacementAction } from '@/modules/assessment/actions';
import { AssessmentTestRunner } from '@/modules/assessment/components/test-runner';
import { Button } from '@/components/ui/button';
import { Target, ArrowLeft } from 'lucide-react';

export const metadata = {
  title: 'Làm bài kiểm tra đầu vào — EngRise',
  description: 'Đang làm bài kiểm tra đánh giá trình độ tiếng Anh',
};

export default async function AssessmentTestPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect('/login?redirectTo=/assessment/test');
  }

  const response = await startOrResumePlacementAction();

  if (!response.success || !response.attemptId || !response.questions) {
    return (
      <main className="mx-auto max-w-2xl px-4 py-16 text-center space-y-4">
        <h2 className="text-xl font-bold text-red-700">Không thể tải bài kiểm tra</h2>
        <p className="text-sm text-slate-600">
          {response.error || 'Đã xảy ra lỗi không xác định. Vui lòng thử lại sau.'}
        </p>
        <Button asChild variant="outline">
          <Link href="/assessment">
            <ArrowLeft className="h-4 w-4" />
            <span>Quay lại trang giới thiệu</span>
          </Link>
        </Button>
      </main>
    );
  }

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900">
      {/* Test Page Top Header */}
      <header className="sticky top-0 z-40 border-b border-slate-200/90 bg-white/95 backdrop-blur-md px-4 sm:px-6 h-14 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-50 text-[#2563EB]">
            <Target className="h-4 w-4" />
          </div>
          <span className="font-bold text-sm sm:text-base text-slate-900">
            Kiểm tra trình độ đầu vào (CEFR)
          </span>
        </div>

        <Button asChild variant="outline" size="sm">
          <Link href="/dashboard">
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Tạm dừng &amp; Về Tổng quan</span>
          </Link>
        </Button>
      </header>

      {/* Interactive Test Runner */}
      <AssessmentTestRunner
        attemptId={response.attemptId}
        questions={response.questions}
        initialAnswers={response.savedAnswers || {}}
        timeLimitSeconds={response.timeLimitSeconds || null}
      />
    </div>
  );
}
