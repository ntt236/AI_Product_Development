import { redirect } from 'next/navigation';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/server';
import { getDetailedAssessmentResult } from '@/modules/assessment/services';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import type { AssessmentSkill } from '@/modules/assessment/types';
import { ArrowLeft, ArrowRight, CheckCircle2, XCircle, RotateCcw, Lightbulb } from 'lucide-react';

interface PageProps {
  params: Promise<{ attemptId: string }>;
}

const CEFR_DESCRIPTIONS: Record<string, { label: string; desc: string }> = {
  pre_a1: {
    label: 'Pre-A1 (Mới bắt đầu / Mất gốc)',
    desc: 'Cần củng cố từ vựng cơ bản và các cấu trúc câu đơn giản nhất.',
  },
  a1: {
    label: 'A1 (Sơ cấp cơ bản)',
    desc: 'Hiểu các từ ngữ thông dụng và ngữ cảnh giao tiếp cực kỳ quen thuộc.',
  },
  a2: {
    label: 'A2 (Sơ trung cấp)',
    desc: 'Giao tiếp trong các tình huống đơn giản hàng ngày và hiểu thông tin cơ bản.',
  },
  b1: {
    label: 'B1 (Trung cấp độc lập)',
    desc: 'Tự tin xử lý tình huống du lịch, công việc thường nhật và diễn đạt ý kiến cá nhân.',
  },
  b2: {
    label: 'B2 (Trung cao cấp)',
    desc: 'Hiểu các văn bản phức tạp, nắm bắt ý trừu tượng và phản xạ giao tiếp trôi chảy.',
  },
  c1: {
    label: 'C1 (Cao cấp)',
    desc: 'Sử dụng ngôn ngữ linh hoạt cho các mục đích xã hội, học thuật và chuyên môn.',
  },
  c2: {
    label: 'C2 (Thành thạo chuyên sâu)',
    desc: 'Làm chủ ngôn ngữ toàn diện như người bản ngữ có học thức.',
  },
};

export async function generateMetadata({ params }: PageProps) {
  const { attemptId } = await params;
  return {
    title: `Kết quả đánh giá — ${attemptId.slice(0, 8)} | EngRise`,
    description: 'Báo cáo chi tiết kết quả bài kiểm tra đánh giá năng lực tiếng Anh',
  };
}

export default async function AssessmentResultPage({ params }: PageProps) {
  const { attemptId } = await params;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect(`/login?redirectTo=/assessment/results/${attemptId}`);
  }

  const { result, attempt, reviews } = await getDetailedAssessmentResult(user.id, attemptId);

  if (!result || !attempt) {
    return (
      <main className="mx-auto max-w-3xl px-4 py-16 text-center space-y-4">
        <h2 className="text-xl font-bold text-red-700">Không tìm thấy kết quả bài thi</h2>
        <p className="text-sm text-slate-600">
          Lượt làm bài này chưa được nộp hoặc bạn không có quyền xem kết quả.
        </p>
        <Button asChild variant="outline">
          <Link href="/dashboard">
            <ArrowLeft className="h-4 w-4" />
            <span>Quay lại Tổng quan</span>
          </Link>
        </Button>
      </main>
    );
  }

  const levelInfo = CEFR_DESCRIPTIONS[result.overall_level] || {
    label: result.overall_level.toUpperCase(),
    desc: 'Trình độ tiếng Anh ước tính của bạn.',
  };

  const skillsList: AssessmentSkill[] = ['vocabulary', 'grammar', 'reading', 'listening'];

  return (
    <main className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 py-7 pb-16 space-y-8">
      <div className="flex items-center justify-between gap-3">
        <Button asChild variant="outline" size="sm">
          <Link href="/dashboard">
            <ArrowLeft className="h-4 w-4" />
            <span>Về Tổng quan</span>
          </Link>
        </Button>
        <Button asChild variant="outline" size="sm">
          <Link href="/assessment/test">
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Làm lại bài đánh giá</span>
          </Link>
        </Button>
      </div>

      {/* Main Hero Score Banner */}
      <Card className="p-6 sm:p-8 text-center">
        <div className="space-y-3">
          <Badge variant="success">Đánh giá hoàn tất</Badge>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900">
            Trình độ ước tính của bạn
          </h1>

          <div className="py-2">
            <span className="inline-block text-4xl sm:text-5xl font-black tracking-wide text-[#2563EB] px-6 py-2.5 rounded-2xl bg-blue-50 border border-blue-200/80">
              {result.overall_level.toUpperCase()}
            </span>
            <p className="text-base font-bold text-slate-900 mt-3">{levelInfo.label}</p>
            <p className="text-sm text-slate-600 max-w-xl mx-auto mt-1">{levelInfo.desc}</p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-6 mt-4 border-t border-slate-100">
            <div>
              <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                Số câu đúng
              </div>
              <div className="text-xl font-extrabold text-[#059669] mt-1">
                {result.correct_answers} / {result.total_questions}
              </div>
            </div>
            <div>
              <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                Độ chính xác
              </div>
              <div className="text-xl font-extrabold text-[#2563EB] mt-1">
                {Math.round(result.accuracy * 100)}%
              </div>
            </div>
            <div>
              <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                Điểm tổng
              </div>
              <div className="text-xl font-extrabold text-slate-900 mt-1">
                {result.total_score} / {result.max_score}
              </div>
            </div>
            <div>
              <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                Ngày hoàn thành
              </div>
              <div className="text-base font-bold text-slate-700 mt-1.5">
                {new Date(result.created_at).toLocaleDateString('vi-VN')}
              </div>
            </div>
          </div>
        </div>
      </Card>

      {/* Skill Breakdown Grid */}
      <section className="space-y-4">
        <h2 className="text-lg font-bold text-slate-900">Năng lực theo từng kỹ năng</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {skillsList.map((skillKey) => {
            const s = result.skill_scores[skillKey];
            if (!s) return null;
            const pct = Math.round(s.accuracy * 100);

            return (
              <Card key={skillKey}>
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between gap-2">
                    <CardTitle className="text-base">{s.title}</CardTitle>
                    <Badge variant={pct >= 70 ? 'success' : pct >= 50 ? 'default' : 'warning'}>
                      Cấp độ {s.estimatedLevel.toUpperCase()}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="space-y-2.5">
                  <div className="flex items-center justify-between text-xs text-slate-600">
                    <span>
                      Đúng {s.correctCount}/{s.totalQuestions} câu
                    </span>
                    <span className="font-bold text-slate-900">{pct}%</span>
                  </div>
                  <Progress
                    value={pct}
                    max={100}
                    indicatorClassName={
                      pct >= 70 ? 'bg-[#059669]' : pct >= 50 ? 'bg-[#2563EB]' : 'bg-[#EA580C]'
                    }
                  />
                </CardContent>
              </Card>
            );
          })}
        </div>
      </section>

      {/* Strengths & Weaknesses */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base text-[#059669]">Điểm mạnh nổi bật</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2 text-sm text-slate-700 list-disc pl-5">
              {result.strengths.map((st, i) => (
                <li key={i}>{st}</li>
              ))}
            </ul>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base text-[#EA580C]">Điểm cần ưu tiên cải thiện</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2 text-sm text-slate-700 list-disc pl-5">
              {result.weaknesses.map((w, i) => (
                <li key={i}>{w}</li>
              ))}
            </ul>
          </CardContent>
        </Card>
      </section>

      {/* Next Step Banner */}
      <Card className="border-emerald-200 bg-[#ECFDF5]/60">
        <CardContent className="p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <h3 className="text-base font-bold text-emerald-950">
              Đã cập nhật trình độ CEFR {result.overall_level.toUpperCase()} vào hồ sơ học tập
            </h3>
            <p className="text-sm text-emerald-900/80">
              Chuyển sang Lộ trình 3 Milestones để khởi tạo hoặc cập nhật kế hoạch học phù hợp với năng lực vừa đo.
            </p>
          </div>
          <Button asChild className="shrink-0">
            <Link href="/learning-path">
              <span>Mở lộ trình học</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
        </CardContent>
      </Card>

      {/* Detailed Question Review */}
      <section className="space-y-4">
        <h2 className="text-lg font-bold text-slate-900">
          Xem lại chi tiết từng câu hỏi &amp; giải thích đáp án
        </h2>

        <div className="space-y-4">
          {reviews.map((rev, idx) => (
            <Card
              key={rev.question.id}
              className={`border-l-4 ${
                rev.isCorrect ? 'border-l-[#059669]' : 'border-l-red-500'
              }`}
            >
              <CardContent className="p-5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-bold text-sm text-slate-900">Câu {idx + 1}</span>
                    <Badge variant={rev.isCorrect ? 'success' : 'destructive'}>
                      {rev.isCorrect ? (
                        <>
                          <CheckCircle2 className="h-3.5 w-3.5" /> Chính xác
                        </>
                      ) : (
                        <>
                          <XCircle className="h-3.5 w-3.5" /> Chưa đúng
                        </>
                      )}
                    </Badge>
                    <span className="text-xs text-slate-500 font-medium">
                      [{rev.question.skill.toUpperCase()}] {rev.question.level.toUpperCase()}
                    </span>
                  </div>

                  <div className="text-xs text-slate-600">
                    Bạn chọn:{' '}
                    <strong className={rev.isCorrect ? 'text-[#059669]' : 'text-red-600'}>
                      {rev.selectedOptionId || 'Chưa trả lời'}
                    </strong>
                    {' · '}Đáp án đúng:{' '}
                    <strong className="text-[#059669]">{rev.correctOptionId}</strong>
                  </div>
                </div>

                {rev.question.context_text && (
                  <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 text-sm text-slate-700 whitespace-pre-line">
                    {rev.question.context_text}
                  </div>
                )}

                <p className="font-semibold text-sm sm:text-base text-slate-900">
                  {rev.question.prompt}
                </p>

                <div className="space-y-2">
                  {rev.question.options.map((opt) => {
                    const isUserPick = rev.selectedOptionId === opt.id;
                    const isCorrectPick = rev.correctOptionId === opt.id;

                    return (
                      <div
                        key={opt.id}
                        className={`px-3.5 py-2.5 rounded-xl border text-sm flex items-center gap-3 ${
                          isCorrectPick
                            ? 'bg-[#ECFDF5] border-emerald-300 text-emerald-950'
                            : isUserPick && !rev.isCorrect
                            ? 'bg-red-50 border-red-200 text-red-900'
                            : 'bg-white border-slate-200/80 text-slate-700'
                        }`}
                      >
                        <strong
                          className={
                            isCorrectPick
                              ? 'text-[#059669]'
                              : isUserPick
                              ? 'text-red-600'
                              : 'text-slate-400'
                          }
                        >
                          {opt.id}.
                        </strong>
                        <span className="flex-1">{opt.text}</span>
                        {isCorrectPick && (
                          <span className="text-xs font-semibold text-[#059669]">Đáp án đúng</span>
                        )}
                        {isUserPick && !isCorrectPick && (
                          <span className="text-xs font-semibold text-red-600">Lựa chọn của bạn</span>
                        )}
                      </div>
                    );
                  })}
                </div>

                <div className="p-3.5 rounded-xl bg-blue-50/70 border border-blue-200/80 text-xs sm:text-sm text-slate-700 flex items-start gap-2.5">
                  <Lightbulb className="h-4 w-4 text-[#2563EB] shrink-0 mt-0.5" />
                  <div>
                    <strong className="text-slate-900">Giải thích: </strong>
                    {rev.explanation}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>
    </main>
  );
}
