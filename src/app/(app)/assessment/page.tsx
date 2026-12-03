import { redirect } from 'next/navigation';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/server';
import {
  getPlacementAssessmentWithQuestions,
  getUserLatestAssessmentResult,
} from '@/modules/assessment/services';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Clock,
  RotateCcw,
  CheckCircle2,
  ArrowRight,
  BookOpen,
  FileCheck2,
  Info,
} from 'lucide-react';

export const metadata = {
  title: 'Đánh giá trình độ đầu vào — EngRise',
  description: 'Đo lường năng lực tiếng Anh ban đầu và xác định trình độ CEFR ước tính',
};

export default async function AssessmentIntroPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect('/login?redirectTo=/assessment');
  }

  const [{ assessment, questions }, { data: inProgressAttempt }, latestResult] = await Promise.all([
    getPlacementAssessmentWithQuestions(),
    supabase
      .from('assessment_attempts')
      .select('id, answered_count, total_questions, started_at')
      .eq('user_id', user.id)
      .eq('status', 'in_progress')
      .order('started_at', { ascending: false })
      .limit(1)
      .maybeSingle(),
    getUserLatestAssessmentResult(user.id),
  ]);

  return (
    <main className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 py-7 sm:py-9 space-y-7 pb-16">
      {/* Header */}
      <div className="space-y-2">
        <Badge variant="default">Đánh giá năng lực CEFR</Badge>
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900">
          Đánh giá trình độ tiếng Anh đầu vào
        </h1>
        <p className="text-sm sm:text-base text-slate-600 max-w-2xl leading-relaxed">
          Đo lường 4 kỹ năng cốt lõi để xác định cấp độ CEFR hiện tại và xây dựng lộ trình học phù hợp nhất cho bạn.
        </p>
      </div>

      {/* Main Grid: Status & Information */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Test Overview Card */}
        <Card>
          <CardContent className="p-6 space-y-5">
            <div className="flex items-center gap-2.5 text-slate-900 font-bold text-base pb-3 border-b border-slate-100">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-50 text-[#2563EB]">
                <BookOpen className="w-4 h-4" />
              </div>
              <h2>Cấu trúc &amp; Quy tắc bài thi</h2>
            </div>

            <div className="space-y-3.5 divide-y divide-slate-100 text-xs">
              <div className="flex items-center justify-between pt-1">
                <div>
                  <div className="font-semibold text-slate-900">Số lượng câu hỏi</div>
                  <div className="text-slate-500">
                    {assessment?.total_questions || questions.length || 16} câu hỏi trắc nghiệm khách quan
                  </div>
                </div>
                <Badge variant="default">{assessment?.total_questions || questions.length || 16} câu</Badge>
              </div>

              <div className="flex items-center justify-between pt-3">
                <div>
                  <div className="font-semibold text-slate-900">Kỹ năng đánh giá</div>
                  <div className="text-slate-500">Từ vựng, Ngữ pháp, Đọc hiểu, Nghe/Hội thoại</div>
                </div>
                <Badge variant="info">4 Kỹ năng</Badge>
              </div>

              <div className="flex items-center justify-between pt-3">
                <div>
                  <div className="font-semibold text-slate-900">Thời gian làm bài ước tính</div>
                  <div className="text-slate-500">20 – 25 phút (Tự do chuyển qua lại giữa các câu)</div>
                </div>
                <Badge variant="secondary">~25 phút</Badge>
              </div>

              <div className="flex items-center justify-between pt-3">
                <div>
                  <div className="font-semibold text-slate-900">Lưu tiến độ &amp; Khôi phục</div>
                  <div className="text-slate-500">Tự động lưu từng câu, có thể tạm dừng và tiếp tục sau.</div>
                </div>
                <Badge variant="success">Tự động lưu</Badge>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Current State / Action Card */}
        <Card className="flex flex-col justify-between">
          <CardContent className="p-6 space-y-5 flex-1 flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-2.5 text-slate-900 font-bold text-base pb-3 border-b border-slate-100 mb-4">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#ECFDF5] text-[#059669]">
                  <FileCheck2 className="w-4 h-4" />
                </div>
                <h2>Trạng thái làm bài của bạn</h2>
              </div>

              {inProgressAttempt ? (
                <div className="space-y-4">
                  <div className="p-4 rounded-xl bg-blue-50/70 border border-blue-200/80 space-y-1">
                    <div className="text-xs font-semibold text-[#2563EB] flex items-center gap-1.5">
                      <Clock className="w-4 h-4" />
                      <span>Bạn có một bài làm đang dang dở</span>
                    </div>
                    <p className="text-xs text-slate-600">
                      Đã hoàn thành:{' '}
                      <strong className="text-slate-900">
                        {inProgressAttempt.answered_count} / {inProgressAttempt.total_questions}
                      </strong>{' '}
                      câu.
                    </p>
                  </div>

                  <Button asChild size="lg" className="w-full">
                    <Link href="/assessment/test">
                      <span>Tiếp tục làm bài thi</span>
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                  </Button>
                </div>
              ) : latestResult ? (
                <div className="space-y-4">
                  <div className="p-4 rounded-xl bg-[#ECFDF5] border border-emerald-200/80 space-y-1">
                    <div className="text-xs font-semibold text-[#059669] flex items-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4" />
                      <span>Bạn đã hoàn thành bài kiểm tra đầu vào</span>
                    </div>
                    <p className="text-xs text-slate-700">
                      Trình độ ước lượng:{' '}
                      <strong className="text-slate-900 font-bold">
                        {latestResult.overall_level.toUpperCase()}
                      </strong>{' '}
                      | Điểm: {latestResult.correct_answers}/{latestResult.total_questions} (
                      {Math.round(latestResult.accuracy * 100)}%)
                    </p>
                  </div>

                  <div className="space-y-2.5">
                    <Button asChild size="lg" className="w-full">
                      <Link href={`/assessment/results/${latestResult.attempt_id}`}>
                        <span>Xem chi tiết kết quả &amp; giải thích đáp án</span>
                        <ArrowRight className="w-4 h-4" />
                      </Link>
                    </Button>
                    <Button asChild variant="outline" className="w-full">
                      <Link href="/assessment/test">
                        <RotateCcw className="w-4 h-4" />
                        <span>Làm lại bài kiểm tra</span>
                      </Link>
                    </Button>
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  <p className="text-xs text-slate-600 leading-relaxed">
                    Bạn chưa thực hiện bài kiểm tra đầu vào nào. Hãy dành khoảng 20 phút tập trung để có kết quả đánh giá khách quan và lộ trình sát với năng lực nhất.
                  </p>

                  <Button asChild size="lg" className="w-full">
                    <Link href="/assessment/test">
                      <span>Bắt đầu làm bài kiểm tra ngay</span>
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                  </Button>
                </div>
              )}
            </div>

            <div className="mt-6 pt-3 border-t border-slate-100 text-[11px] text-slate-500 leading-relaxed flex items-start gap-2">
              <Info className="w-4 h-4 shrink-0 text-slate-400 mt-0.5" />
              <span>
                <strong className="text-slate-700">Lưu ý học thuật:</strong> Cấp độ CEFR trong hệ thống là chỉ số ước tính nội bộ (Pre-A1 đến C1) nhằm hỗ trợ cá nhân hóa bài học, không phải chứng chỉ quốc tế chính thức.
              </span>
            </div>
          </CardContent>
        </Card>
      </div>
    </main>
  );
}
