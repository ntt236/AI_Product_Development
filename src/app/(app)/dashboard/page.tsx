import { redirect } from 'next/navigation';
import Link from 'next/link';
import {
  Flame,
  CalendarCheck,
  BookMarked,
  Compass,
  ArrowRight,
  Clock,
  ChevronRight,
  Brain,
  Play,
  Plus,
  RotateCw,
  Target,
  CheckCircle2,
} from 'lucide-react';
import { createClient } from '@/lib/supabase/server';
import { getCurrentUserProfile } from '@/modules/profile/services';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { GOAL_OPTIONS } from '@/modules/onboarding/constants';
import { getUserLatestAssessmentResult } from '@/modules/assessment/services';
import { getUserLearningPath } from '@/modules/learning-path/services';
import { getDailyPlan } from '@/modules/daily-plan/services';
import { getVocabularyStats } from '@/modules/vocabulary/services';
import { getUserStreak } from '@/modules/streak/services';

export const metadata = {
  title: 'Tổng quan — EngRise',
  description: 'Trung tâm theo dõi tiến độ và kế hoạch học tiếng Anh hàng ngày',
};

export default async function DashboardPage() {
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

  // Fetch active goals & preferences
  const [{ data: goals }, { data: preferences }] = await Promise.all([
    supabase
      .from('goals')
      .select('*')
      .eq('user_id', user.id)
      .eq('status', 'active'),
    supabase
      .from('learner_preferences')
      .select('*')
      .eq('user_id', user.id)
      .maybeSingle(),
  ]);

  // Fetch assessment, learning path, daily plan, vocabulary stats, and streak
  const [latestAssessment, learningPathData, todayPlan, vocabStats, streak] = await Promise.all([
    getUserLatestAssessmentResult(user.id),
    getUserLearningPath(user.id),
    getDailyPlan(user.id),
    getVocabularyStats(user.id),
    getUserStreak(user.id),
  ]);

  const currentPath = learningPathData.path;
  const primaryGoal = goals?.find((g) => g.priority === 'primary');
  const secondaryGoals = goals?.filter((g) => g.priority === 'secondary') || [];

  const getGoalDetails = (type?: string) => {
    return GOAL_OPTIONS.find((g) => g.type === type);
  };

  // Determine Vietnam-friendly time greeting (UTC+7 safe fallback)
  const vnHour = Number(
    new Intl.DateTimeFormat('en-US', {
      hour: 'numeric',
      hour12: false,
      timeZone: 'Asia/Ho_Chi_Minh',
    }).format(new Date())
  );
  const timeGreeting =
    vnHour < 12 ? 'Chào buổi sáng' : vnHour < 18 ? 'Chào buổi chiều' : 'Chào buổi tối';

  const displayName = profile?.display_name || user.email?.split('@')[0] || 'bạn';
  const targetMinutes = todayPlan?.target_minutes || preferences?.daily_minutes || 30;
  const completedMinutes = todayPlan?.completed_minutes || 0;
  const tasks = todayPlan?.tasks || [];
  const hasTodayPlan = Boolean(todayPlan && tasks.length > 0);
  const completedTasksCount = tasks.filter((t) => t.status === 'completed').length;
  const totalTasksCount = tasks.length;
  const remainingTasks = tasks.filter((t) => t.status !== 'completed');
  const nextTask = remainingTasks[0] || null;

  const dailyProgressPercent =
    hasTodayPlan && targetMinutes > 0
      ? Math.min(100, Math.round((completedMinutes / targetMinutes) * 100))
      : 0;

  // Dynamic hero summary aligned with actual daily plan state
  let heroSummary = `Mục tiêu hôm nay của bạn là ${targetMinutes} phút. Hãy tạo kế hoạch học từ lộ trình để bắt đầu ngay.`;
  if (hasTodayPlan) {
    if (remainingTasks.length === 0) {
      heroSummary = `Tuyệt vời! Bạn đã hoàn thành toàn bộ ${totalTasksCount} nhiệm vụ (${completedMinutes} phút) trong ngày hôm nay.`;
    } else {
      heroSummary = `Bạn còn ${remainingTasks.length}/${totalTasksCount} bài học hôm nay (${completedMinutes}/${targetMinutes} phút). Hoàn thành để giữ vững chuỗi học tập nhé.`;
    }
  }

  // Primary Hero CTA synced with Daily Plan state
  const heroPrimaryHref = hasTodayPlan
    ? nextTask?.content_item_id
      ? `/daily-plan/practice/${nextTask.id}`
      : '/daily-plan'
    : '/daily-plan';

  const renderPathStatusBadge = (status: string) => {
    switch (status) {
      case 'active':
        return <Badge variant="success">Đang hoạt động</Badge>;
      case 'proposed':
        return <Badge variant="info">Chờ duyệt</Badge>;
      case 'paused':
        return <Badge variant="warning">Đang tạm dừng</Badge>;
      case 'completed':
        return <Badge variant="success">Hoàn thành</Badge>;
      case 'rejected':
        return <Badge variant="secondary">Đã từ chối</Badge>;
      default:
        return <Badge variant="secondary">{status}</Badge>;
    }
  };

  return (
    <main className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-7 sm:py-8 space-y-7 pb-16">
      {/* =====================================================================
          1. HERO GREETING BANNER (Editorial Light — Single Primary CTA)
          ===================================================================== */}
      <section className="rounded-2xl bg-white border border-slate-200/90 shadow-[0_1px_3px_rgba(15,23,42,0.04)] p-6 sm:p-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900">
              {timeGreeting}, {displayName}! 👋
            </h1>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
              {heroSummary}
            </p>
          </div>

          {/* Primary CTA (Only solid #2563EB button on Dashboard) + optional secondary outline */}
          <div className="flex flex-wrap sm:flex-nowrap items-center gap-3 shrink-0">
            <Button asChild size="lg" className="w-full sm:w-auto">
              <Link href={heroPrimaryHref}>
                {hasTodayPlan ? (
                  <>
                    <Play className="h-4 w-4 fill-current" />
                    <span>
                      {remainingTasks.length === 0 ? 'Xem lại kế hoạch hôm nay' : 'Vào bài học hôm nay'}
                    </span>
                  </>
                ) : (
                  <>
                    <Plus className="h-4 w-4" />
                    <span>Tạo kế hoạch học hôm nay</span>
                  </>
                )}
              </Link>
            </Button>

            {vocabStats.dueWords > 0 && (
              <Button asChild variant="outline" size="lg" className="w-full sm:w-auto">
                <Link href="/vocabulary">
                  <RotateCw className="h-4 w-4 text-[#EA580C]" />
                  <span>Ôn {vocabStats.dueWords} từ đến hạn</span>
                </Link>
              </Button>
            )}
          </div>
        </div>
      </section>

      {/* =====================================================================
          2. KEY METRIC SUMMARY GRID (4 CLEAN EDITORIAL CARDS)
          ===================================================================== */}
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {/* Metric 1: Streak */}
        <Card hoverGlow>
          <CardContent className="p-5 flex items-start justify-between gap-3">
            <div className="space-y-1.5 min-w-0">
              <p className="text-xs font-semibold text-slate-500">Chuỗi học tập</p>
              <div className="flex items-baseline gap-1.5">
                <span className="text-3xl font-extrabold tracking-tight text-slate-900">
                  {streak.currentStreak}
                </span>
                <span className="text-xs font-medium text-slate-500">ngày liên tiếp</span>
              </div>
              <div className="pt-0.5">
                <Badge
                  variant={
                    streak.hasStudiedToday
                      ? 'success'
                      : streak.streakStatus === 'at_risk'
                      ? 'warning'
                      : 'secondary'
                  }
                >
                  {streak.hasStudiedToday
                    ? 'Đã học hôm nay'
                    : streak.streakStatus === 'at_risk'
                    ? 'Cần học giữ chuỗi'
                    : `Kỷ lục: ${streak.longestStreak} ngày`}
                </Badge>
              </div>
            </div>
            <div
              className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border ${
                streak.hasStudiedToday || streak.currentStreak > 0
                  ? 'bg-[#FFF7ED] border-orange-200/80 text-[#EA580C]'
                  : 'bg-slate-50 border-slate-200 text-slate-400'
              }`}
            >
              <Flame className={`h-5 w-5 ${streak.hasStudiedToday ? 'fill-[#EA580C]' : ''}`} />
            </div>
          </CardContent>
        </Card>

        {/* Metric 2: Daily Target */}
        <Card hoverGlow>
          <CardContent className="p-5 flex items-start justify-between gap-3">
            <div className="space-y-1.5 min-w-0">
              <p className="text-xs font-semibold text-slate-500">Mục tiêu hôm nay</p>
              <div className="flex items-baseline gap-1.5">
                <span className="text-3xl font-extrabold tracking-tight text-slate-900">
                  {completedMinutes}
                </span>
                <span className="text-xs font-medium text-slate-500">/ {targetMinutes} phút</span>
              </div>
              <div className="pt-0.5">
                <span className="inline-flex items-center text-xs font-semibold text-[#059669]">
                  {completedTasksCount}/{totalTasksCount} bài xong
                </span>
              </div>
            </div>
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#ECFDF5] border border-emerald-200/80 text-[#059669]">
              <CalendarCheck className="h-5 w-5" />
            </div>
          </CardContent>
        </Card>

        {/* Metric 3: Vocabulary */}
        <Card hoverGlow>
          <CardContent className="p-5 flex items-start justify-between gap-3">
            <div className="space-y-1.5 min-w-0">
              <p className="text-xs font-semibold text-slate-500">Sổ từ vựng</p>
              <div className="flex items-baseline gap-1.5">
                <span className="text-3xl font-extrabold tracking-tight text-slate-900">
                  {vocabStats.totalWords}
                </span>
                <span className="text-xs font-medium text-slate-500">từ đã lưu</span>
              </div>
              <div className="pt-0.5">
                {vocabStats.dueWords > 0 ? (
                  <Badge variant="warning">{vocabStats.dueWords} từ cần ôn</Badge>
                ) : (
                  <Badge variant="success">{vocabStats.masteredWords} từ thuộc sâu</Badge>
                )}
              </div>
            </div>
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-50 border border-blue-200/80 text-[#2563EB]">
              <BookMarked className="h-5 w-5" />
            </div>
          </CardContent>
        </Card>

        {/* Metric 4: CEFR Level */}
        <Card hoverGlow>
          <CardContent className="p-5 flex items-start justify-between gap-3">
            <div className="space-y-1.5 min-w-0">
              <p className="text-xs font-semibold text-slate-500">Trình độ CEFR</p>
              <div className="flex items-baseline gap-1.5">
                <span className="text-3xl font-extrabold tracking-tight text-[#2563EB]">
                  {profile?.estimated_level ? profile.estimated_level.toUpperCase() : 'A1'}
                </span>
                <span className="text-xs font-medium text-slate-500">
                  {latestAssessment ? `Đúng ${Math.round(latestAssessment.accuracy * 100)}%` : 'Ước tính'}
                </span>
              </div>
              <div className="pt-0.5">
                {currentPath ? (
                  renderPathStatusBadge(currentPath.status)
                ) : (
                  <Badge variant="secondary">Chưa tạo lộ trình</Badge>
                )}
              </div>
            </div>
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-indigo-50 border border-indigo-200/80 text-indigo-600">
              <Compass className="h-5 w-5" />
            </div>
          </CardContent>
        </Card>
      </section>

      {/* =====================================================================
          3. MAIN CONTENT: 2-COLUMN EDITORIAL LAYOUT
          ===================================================================== */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* LEFT COLUMN (8 COLS): Daily Plan & Learning Path Roadmap */}
        <div className="lg:col-span-8 space-y-6">
          {/* Today's Learning Plan Card */}
          <Card>
            <CardHeader className="pb-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#ECFDF5] border border-emerald-200/80 text-[#059669]">
                    <CalendarCheck className="h-5 w-5" />
                  </div>
                  <div>
                    <CardTitle>Kế hoạch học hôm nay</CardTitle>
                    <CardDescription>
                      {hasTodayPlan
                        ? `Hoàn thành các nhiệm vụ để đạt mục tiêu ${targetMinutes} phút mỗi ngày`
                        : 'Tạo danh sách bài học hôm nay dựa trên lộ trình 3 Milestones của bạn'}
                    </CardDescription>
                  </div>
                </div>

                <Button asChild size="sm" variant="outline" className="self-start sm:self-auto">
                  <Link href="/daily-plan">
                    <span>{hasTodayPlan ? 'Mở kế hoạch ngày' : 'Tạo kế hoạch'}</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </Button>
              </div>
            </CardHeader>

            <CardContent className="space-y-5">
              {hasTodayPlan ? (
                <>
                  {/* Progress Bar */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-xs text-slate-600 font-medium">
                      <span>
                        Thời gian: <strong className="text-slate-900">{completedMinutes}</strong> / {targetMinutes} phút
                      </span>
                      <span className="font-bold text-[#059669]">{dailyProgressPercent}%</span>
                    </div>
                    <Progress
                      value={completedMinutes}
                      max={targetMinutes || 30}
                      indicatorClassName="bg-[#059669]"
                    />
                  </div>

                  {/* Concrete Task List (2-3 tasks preview or full list) */}
                  <div className="space-y-2.5 pt-1">
                    <div className="flex items-center justify-between">
                      <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                        Nhiệm vụ trong ngày ({completedTasksCount}/{totalTasksCount} hoàn thành)
                      </p>
                    </div>

                    <div className="space-y-2.5">
                      {tasks.slice(0, 4).map((task, idx) => {
                        const isDone = task.status === 'completed';
                        const taskHref = task.content_item_id
                          ? `/daily-plan/practice/${task.id}`
                          : '/daily-plan';

                        return (
                          <div
                            key={task.id}
                            className={`flex items-center justify-between gap-3 p-3.5 rounded-xl border transition-colors ${
                              isDone
                                ? 'border-emerald-200/80 bg-[#ECFDF5]/60'
                                : 'border-slate-200/90 bg-slate-50/50 hover:bg-slate-50'
                            }`}
                          >
                            <div className="flex items-start gap-3 min-w-0">
                              <div
                                className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-bold mt-0.5 ${
                                  isDone
                                    ? 'bg-[#059669] text-white'
                                    : 'bg-white text-slate-600 border border-slate-300'
                                }`}
                              >
                                {isDone ? <CheckCircle2 className="h-3.5 w-3.5" /> : idx + 1}
                              </div>
                              <div className="min-w-0">
                                <p
                                  className={`text-sm font-semibold leading-snug ${
                                    isDone ? 'text-emerald-900 line-through decoration-emerald-400/70' : 'text-slate-900'
                                  }`}
                                >
                                  {task.title}
                                </p>
                                <div className="flex flex-wrap items-center gap-2 mt-1 text-xs text-slate-500">
                                  <span className="inline-flex items-center gap-1">
                                    <Clock className="h-3 w-3" />
                                    {task.estimated_minutes} phút
                                  </span>
                                  <span>•</span>
                                  <span className="capitalize">{task.skill}</span>
                                </div>
                              </div>
                            </div>

                            <div className="shrink-0">
                              {isDone ? (
                                <Badge variant="success">Hoàn thành</Badge>
                              ) : (
                                <Button asChild size="sm" variant="outline" className="h-8 text-xs gap-1">
                                  <Link href={taskHref}>
                                    <span>Bắt đầu</span>
                                    <ChevronRight className="h-3.5 w-3.5" />
                                  </Link>
                                </Button>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    {tasks.length > 4 && (
                      <div className="pt-1 text-center">
                        <Button asChild variant="link" size="sm" className="text-xs">
                          <Link href="/daily-plan">Xem thêm {tasks.length - 4} nhiệm vụ khác →</Link>
                        </Button>
                      </div>
                    )}
                  </div>
                </>
              ) : (
                <div className="py-6 px-4 rounded-xl border border-dashed border-slate-300 bg-slate-50/60 text-center space-y-3">
                  <p className="text-sm font-medium text-slate-700">
                    Chưa có kế hoạch học cho ngày hôm nay.
                  </p>
                  <p className="text-xs text-slate-500 max-w-md mx-auto">
                    Hệ thống sẽ tự động chọn 2–3 bài luyện tập phù hợp nhất từ Milestone hiện tại của bạn.
                  </p>
                  <Button asChild variant="outline" size="sm">
                    <Link href="/daily-plan">
                      <Plus className="h-3.5 w-3.5" />
                      <span>Tạo kế hoạch ngay</span>
                    </Link>
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Learning Path Roadmap Spotlight Card */}
          <Card>
            <CardHeader className="pb-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 border border-blue-200/80 text-[#2563EB]">
                    <Compass className="h-5 w-5" />
                  </div>
                  <div>
                    <CardTitle>Lộ trình học cá nhân hóa</CardTitle>
                    <CardDescription>
                      Khung 3 Milestones theo trình độ và mục tiêu học tập của bạn
                    </CardDescription>
                  </div>
                </div>

                {currentPath && renderPathStatusBadge(currentPath.status)}
              </div>
            </CardHeader>

            <CardContent className="space-y-5">
              {currentPath ? (
                <>
                  {/* Full unwrapped Learning Path Title + Metadata */}
                  <div className="p-4 rounded-xl border border-slate-200/90 bg-slate-50/70 space-y-4">
                    <div className="space-y-1">
                      <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
                        Tên lộ trình
                      </span>
                      <p className="text-base font-bold text-slate-900 leading-snug break-words">
                        {currentPath.title}
                      </p>
                    </div>

                    <div className="grid grid-cols-3 gap-3 pt-3 border-t border-slate-200/80">
                      <div className="space-y-0.5">
                        <span className="text-[11px] font-medium text-slate-500 uppercase">
                          Mục tiêu CEFR
                        </span>
                        <p className="text-sm font-bold text-[#2563EB]">
                          {currentPath.target_level.toUpperCase()}
                        </p>
                      </div>
                      <div className="space-y-0.5">
                        <span className="text-[11px] font-medium text-slate-500 uppercase">
                          Thời lượng
                        </span>
                        <p className="text-sm font-bold text-slate-900">
                          ~{currentPath.estimated_weeks} tuần
                        </p>
                      </div>
                      <div className="space-y-0.5">
                        <span className="text-[11px] font-medium text-slate-500 uppercase">
                          Phiên bản
                        </span>
                        <p className="text-sm font-bold text-indigo-600">
                          v{currentPath.current_version}
                          {currentPath.is_user_modified ? ' (Tùy chỉnh)' : ''}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <Button asChild variant="outline">
                      <Link href="/learning-path" className="gap-2">
                        <span>
                          {currentPath.status === 'proposed'
                            ? 'Duyệt lộ trình đề xuất'
                            : currentPath.status === 'paused'
                            ? 'Tiếp tục lộ trình'
                            : 'Xem toàn bộ lộ trình 3 Milestones'}
                        </span>
                        <ArrowRight className="h-4 w-4" />
                      </Link>
                    </Button>
                    {currentPath.status === 'proposed' && (
                      <p className="text-xs font-medium text-[#EA580C]">
                        Đang chờ bạn phê duyệt trước khi bắt đầu.
                      </p>
                    )}
                  </div>
                </>
              ) : (
                <div className="py-6 text-center space-y-4">
                  <p className="text-sm text-slate-600 max-w-lg mx-auto">
                    {latestAssessment
                      ? 'Bạn đã hoàn tất bài đánh giá! Hệ thống sẵn sàng tạo Lộ trình học 3 Milestones riêng cho bạn.'
                      : 'Làm bài kiểm tra đánh giá năng lực để tạo lộ trình sát nhất với trình độ hiện tại.'}
                  </p>
                  <div className="flex flex-wrap justify-center gap-3">
                    <Button asChild variant="outline">
                      <Link href="/learning-path">Khởi tạo lộ trình học</Link>
                    </Button>
                    {!latestAssessment && (
                      <Button asChild variant="outline">
                        <Link href="/assessment">Làm bài đánh giá đầu vào</Link>
                      </Button>
                    )}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* RIGHT COLUMN (4 COLS): Vocabulary Widget, Assessment & Goals */}
        <div className="lg:col-span-4 space-y-6">
          {/* Spaced Repetition Vocabulary Review Widget */}
          <Card>
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#FFF7ED] border border-orange-200/80 text-[#EA580C]">
                    <BookMarked className="h-4 w-4" />
                  </div>
                  <div>
                    <CardTitle className="text-base">Ôn tập ngắt quãng</CardTitle>
                    <CardDescription className="text-xs">Flashcards Spaced Review</CardDescription>
                  </div>
                </div>
                <Badge variant={vocabStats.dueWords > 0 ? 'warning' : 'success'}>
                  {vocabStats.dueWords > 0 ? `${vocabStats.dueWords} từ đến hạn` : 'Đã xong'}
                </Badge>
              </div>
            </CardHeader>

            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-2.5 text-center">
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/80">
                  <p className="text-[11px] font-medium text-slate-500">Đang học</p>
                  <p className="text-lg font-bold text-slate-900 mt-0.5">{vocabStats.learningWords}</p>
                </div>
                <div className="p-3 rounded-xl bg-blue-50/50 border border-blue-100">
                  <p className="text-[11px] font-medium text-slate-500">Đang ôn</p>
                  <p className="text-lg font-bold text-[#2563EB] mt-0.5">{vocabStats.reviewingWords}</p>
                </div>
                <div className="p-3 rounded-xl bg-[#ECFDF5]/60 border border-emerald-100">
                  <p className="text-[11px] font-medium text-slate-500">Thuộc sâu</p>
                  <p className="text-lg font-bold text-[#059669] mt-0.5">{vocabStats.masteredWords}</p>
                </div>
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/80">
                  <p className="text-[11px] font-medium text-slate-500">Tổng lưu</p>
                  <p className="text-lg font-bold text-slate-900 mt-0.5">{vocabStats.totalWords}</p>
                </div>
              </div>

              <Button asChild variant="outline" className="w-full gap-2">
                <Link href="/vocabulary">
                  <span>
                    {vocabStats.dueWords > 0
                      ? `Ôn tập ngay (${vocabStats.dueWords} từ)`
                      : 'Mở sổ từ vựng'}
                  </span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
            </CardContent>
          </Card>

          {/* Placement Assessment Card */}
          <Card>
            <CardHeader className="pb-3">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-indigo-50 border border-indigo-200/80 text-indigo-600">
                  <Brain className="h-4 w-4" />
                </div>
                <div>
                  <CardTitle className="text-base">Đánh giá năng lực</CardTitle>
                  <CardDescription className="text-xs">Kiểm tra trình độ CEFR</CardDescription>
                </div>
              </div>
            </CardHeader>

            <CardContent className="space-y-4">
              {latestAssessment ? (
                <div className="space-y-3">
                  <div className="flex items-center justify-between p-3.5 rounded-xl bg-slate-50 border border-slate-200/80">
                    <div>
                      <p className="text-xs text-slate-500">Trình độ xác thực</p>
                      <p className="text-lg font-extrabold text-[#2563EB]">
                        {latestAssessment.overall_level.toUpperCase()}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-xs text-slate-500">Điểm số</p>
                      <p className="text-sm font-bold text-slate-900">
                        {latestAssessment.correct_answers}/{latestAssessment.total_questions} (
                        {Math.round(latestAssessment.accuracy * 100)}%)
                      </p>
                    </div>
                  </div>

                  <div className="flex gap-2">
                    <Button asChild variant="outline" size="sm" className="w-full text-xs">
                      <Link href={`/assessment/results/${latestAssessment.attempt_id}`}>
                        Xem phân tích
                      </Link>
                    </Button>
                    <Button asChild variant="ghost" size="sm" className="w-full text-xs">
                      <Link href="/assessment">Test lại</Link>
                    </Button>
                  </div>
                </div>
              ) : (
                <div className="space-y-3">
                  <p className="text-xs text-slate-600 leading-relaxed">
                    Làm bài kiểm tra 16 câu hỏi (~20 phút) để đo 4 kỹ năng và xác định chính xác trình độ hiện tại.
                  </p>
                  <Button asChild variant="outline" size="sm" className="w-full">
                    <Link href="/assessment">Bắt đầu đánh giá</Link>
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Profile Goals & Schedule Card */}
          <Card>
            <CardHeader className="pb-3">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-slate-100 border border-slate-200/80 text-slate-700">
                  <Target className="h-4 w-4" />
                </div>
                <div>
                  <CardTitle className="text-base">Mục tiêu &amp; Lịch học</CardTitle>
                  <CardDescription className="text-xs">Thiết lập cá nhân</CardDescription>
                </div>
              </div>
            </CardHeader>

            <CardContent className="space-y-3.5 text-xs">
              <div>
                <span className="text-slate-500 uppercase font-semibold text-[10px] tracking-wider">
                  Mục tiêu chính
                </span>
                <p className="text-sm font-bold text-slate-900 mt-0.5">
                  {primaryGoal
                    ? getGoalDetails(primaryGoal.goal_type)?.title || primaryGoal.title
                    : 'Chưa chọn'}
                </p>
                {primaryGoal?.target_toeic_score && (
                  <p className="text-xs font-medium text-[#2563EB] mt-0.5">
                    Mục tiêu TOEIC: {primaryGoal.target_toeic_score} điểm
                  </p>
                )}
                {secondaryGoals.length > 0 && (
                  <div className="mt-2">
                    <span className="text-slate-500 uppercase font-semibold text-[10px] tracking-wider">
                      Mục tiêu bổ trợ
                    </span>
                    <p className="text-xs text-slate-600 mt-0.5">
                      {secondaryGoals
                        .map((g) => getGoalDetails(g.goal_type)?.title || g.title)
                        .join(', ')}
                    </p>
                  </div>
                )}
              </div>

              <div className="grid grid-cols-2 gap-2 pt-3 border-t border-slate-100">
                <div>
                  <span className="text-slate-500 text-[10px] uppercase font-semibold tracking-wider">
                    Thời lượng
                  </span>
                  <p className="text-xs font-bold text-slate-900 mt-0.5">
                    {preferences?.daily_minutes || 30} phút / ngày
                  </p>
                </div>
                <div>
                  <span className="text-slate-500 text-[10px] uppercase font-semibold tracking-wider">
                    Tần suất
                  </span>
                  <p className="text-xs font-bold text-slate-900 mt-0.5">
                    {preferences?.preferred_study_days?.length || 5} ngày / tuần
                  </p>
                </div>
              </div>

              <div className="pt-1 text-right">
                <Button asChild variant="link" size="sm" className="text-xs">
                  <Link href="/onboarding">Chỉnh sửa mục tiêu &amp; thời gian →</Link>
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </main>
  );
}
