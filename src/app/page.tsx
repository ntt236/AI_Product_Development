import Link from 'next/link';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { createClient } from '@/lib/supabase/server';
import {
  ArrowRight,
  Compass,
  Calendar,
  BookOpen,
  Shield,
  GraduationCap,
} from 'lucide-react';

export default async function HomePage() {
  const isSupabaseConfigured = Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
      (process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
        process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY)
  );

  let user = null;
  if (isSupabaseConfigured) {
    try {
      const supabase = await createClient();
      const { data } = await supabase.auth.getUser();
      user = data.user;
    } catch {
      user = null;
    }
  }

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900 flex flex-col">
      {/* Top Navbar */}
      <header className="sticky top-0 z-40 w-full border-b border-slate-200/90 bg-white/90 backdrop-blur-md">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5">
            <span className="w-8 h-8 rounded-xl bg-[#2563EB] flex items-center justify-center text-white shadow-sm">
              <BookOpen className="w-4 h-4" />
            </span>
            <span className="font-extrabold text-lg tracking-tight text-slate-900">
              EngRise
            </span>
          </Link>

          <div className="flex items-center gap-2.5">
            {user ? (
              <Button asChild size="sm">
                <Link href="/dashboard">
                  <span>Vào học ngay</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </Button>
            ) : (
              <>
                <Button asChild variant="ghost" size="sm">
                  <Link href="/login">Đăng nhập</Link>
                </Button>
                <Button asChild size="sm">
                  <Link href="/register">Đăng ký miễn phí</Link>
                </Button>
              </>
            )}
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20 space-y-16">
        {/* Hero Section */}
        <section className="text-center space-y-6 max-w-3xl mx-auto">
          <Badge variant="default" className="px-3 py-1">
            Lộ trình tiếng Anh cá nhân hóa chuẩn CEFR &amp; TOEIC
          </Badge>

          <h1 className="text-4xl sm:text-5xl font-black tracking-tight text-slate-900 leading-tight">
            Học tiếng Anh đúng trọng tâm, tiến bộ rõ ràng mỗi ngày
          </h1>

          <p className="text-base sm:text-lg text-slate-600 max-w-2xl mx-auto leading-relaxed">
            Đánh giá năng lực chuẩn CEFR, xây dựng lộ trình 3 chặng, luyện 4 kỹ năng, thi thử TOEIC chuẩn ETS và ôn tập từ vựng bằng thuật toán lặp lại ngắt quãng.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
            {user ? (
              <Button asChild size="lg" className="w-full sm:w-auto px-7">
                <Link href="/dashboard">
                  <span>Mở không gian học tập</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </Button>
            ) : (
              <>
                <Button asChild size="lg" className="w-full sm:w-auto px-7">
                  <Link href="/register">
                    <span>Bắt đầu miễn phí</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </Button>
                <Button asChild variant="outline" size="lg" className="w-full sm:w-auto px-6">
                  <Link href="/login">Đã có tài khoản? Đăng nhập</Link>
                </Button>
              </>
            )}
          </div>
        </section>

        {/* Feature Highlights Grid */}
        <section className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <Card hoverGlow>
            <CardContent className="p-6 space-y-3">
              <div className="w-11 h-11 rounded-xl bg-blue-50 text-[#2563EB] border border-blue-200/80 flex items-center justify-center">
                <Compass className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-slate-900">Lộ trình 3 Milestones</h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                Thiết kế lộ trình sát với trình độ hiện tại và mục tiêu của bạn, linh hoạt tùy chỉnh thứ tự chủ đề theo ý muốn.
              </p>
            </CardContent>
          </Card>

          <Card hoverGlow>
            <CardContent className="p-6 space-y-3">
              <div className="w-11 h-11 rounded-xl bg-[#ECFDF5] text-[#059669] border border-emerald-200/80 flex items-center justify-center">
                <Calendar className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-slate-900">Kế hoạch học hàng ngày</h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                Chia nhỏ bài học vừa vặn quỹ thời gian mỗi ngày để duy trì chuỗi học đều đặn mà không bị quá tải.
              </p>
            </CardContent>
          </Card>

          <Card hoverGlow>
            <CardContent className="p-6 space-y-3">
              <div className="w-11 h-11 rounded-xl bg-[#FFF7ED] text-[#EA580C] border border-orange-200/80 flex items-center justify-center">
                <BookOpen className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-slate-900">Flashcards &amp; TOEIC ETS</h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                Ôn tập từ vựng giãn cách thông minh kết hợp luyện đề TOEIC đầy đủ 7 Part kèm âm thanh và giải thích chi tiết.
              </p>
            </CardContent>
          </Card>
        </section>

        {/* Highlights Footer Grid */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <Card>
            <CardContent className="p-6 space-y-3">
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <GraduationCap className="w-4 h-4 text-[#2563EB]" />
                <span>Hệ thống học tập đầy đủ</span>
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Tích hợp Đánh giá đầu vào CEFR, Lộ trình cá nhân hóa, Luyện 4 kỹ năng Nghe – Nói – Đọc – Viết, Sổ từ vựng Flashcard và Phòng thi TOEIC 200 câu.
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6 space-y-3">
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <Shield className="w-4 h-4 text-[#059669]" />
                <span>Bảo mật &amp; Toàn vẹn tiến độ</span>
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Dữ liệu học tập, điểm thi và chuỗi ngày học được đồng bộ an toàn theo từng tài khoản cá nhân trên Supabase.
              </p>
            </CardContent>
          </Card>
        </section>
      </main>

      <footer className="border-t border-slate-200/90 py-6 bg-white text-center text-xs text-slate-500">
        <div className="max-w-6xl mx-auto px-4">
          EngRise &bull; Nền tảng Học Tiếng Anh Cá Nhân Hóa
        </div>
      </footer>
    </div>
  );
}
