# Báo cáo phiên làm việc: Thiết kế lại giao diện Modern Light Editorial EdTech & Kiểm tra luồng chức năng (2026-12-12)

## 1. Mục tiêu
- Chuyển đổi toàn bộ ứng dụng từ giao diện Dark AI Template (nền đen + viền neon cyan) sang phong cách **Modern Light Editorial EdTech** (`#F8FAFC` / `#FFFFFF`, bo góc `rounded-2xl`, viền mảnh `slate-200/90`, đổ bóng nhẹ).
- Thay thanh Topbar 7 mục bị rớt 2 dòng bằng **Fixed Left Sidebar (`w-60`)** với 5 mục gọn gàng (`whitespace-nowrap`) + drawer trên mobile và thanh Header trên cùng chứa Streak, CEFR và Avatar Dropdown Menu.
- Khắc phục mâu thuẫn dữ liệu trên Dashboard (đồng bộ CTA Banner với trạng thái Kế hoạch ngày, chỉ giữ 1 nút Primary `#2563EB`, bỏ `truncate` cắt tên lộ trình học).
- Nâng cấp Flashcard Sổ từ vựng với nút phát âm audio (Web Speech API) và 4 mức đánh giá ghi nhớ (*Quên / Khó / Tốt / Dễ*).
- Kiểm tra toàn bộ mã nguồn, TypeScript, ESLint và bộ kiểm thử tự động.

## 2. File đã tạo & chỉnh sửa
- **Theme & UI Primitives**:
  - `src/app/globals.css`, `src/app/layout.tsx`
  - `src/components/ui/button.tsx`, `src/components/ui/card.tsx`, `src/components/ui/badge.tsx`, `src/components/ui/input.tsx`, `src/components/ui/progress.tsx`, `src/components/ui/state-feedback.tsx`
- **App Shell & Navigation**:
  - `src/components/layout/app-shell.tsx` (Fixed left sidebar `w-60`, mobile drawer, top bar với Streak, CEFR badge, Avatar dropdown)
  - `src/components/layout/roadmap-tabs.tsx` (Tab chuyển mượt giữa `Kế hoạch hôm nay` và `Lộ trình 3 Milestones`)
  - `src/components/layout/navbar.tsx` (Header tối giản cho luồng làm bài tập trung)
  - `src/app/(app)/layout.tsx` (Server layout đồng bộ user, profile, streak, số từ vựng đến hạn)
- **Dashboard & Sub-pages**:
  - `src/app/(app)/dashboard/page.tsx`
  - `src/app/(app)/daily-plan/page.tsx`, `src/app/(app)/daily-plan/daily-plan-view.tsx`
  - `src/app/(app)/learning-path/page.tsx`, `src/app/(app)/learning-path/learning-path-view.tsx`
  - `src/app/(app)/vocabulary/page.tsx`, `src/app/(app)/vocabulary/vocabulary-view.tsx`
  - `src/app/(app)/skills/page.tsx`, `src/app/(app)/skills/skills-view.tsx`
  - `src/app/(app)/toeic/page.tsx`, `src/app/(app)/toeic/toeic-hub-view.tsx`, `src/app/(app)/toeic/test/[slug]/exam-room.tsx`, `src/app/(app)/toeic/result/[attemptId]/page.tsx`, `src/app/(app)/toeic/result/[attemptId]/result-view.tsx`
  - `src/app/(app)/assessment/page.tsx`, `src/app/(app)/assessment/test/page.tsx`, `src/app/(app)/assessment/results/[attemptId]/page.tsx`, `src/modules/assessment/components/test-runner.tsx`
  - `src/app/page.tsx`, `src/app/(auth)/login/page.tsx`, `src/app/(auth)/register/page.tsx`, `src/app/(app)/onboarding/onboarding-form.tsx`
- **Test Fix**:
  - `tests/toeic/toeic_lifecycle.test.mjs`: Chuẩn hóa CRLF/LF khi kiểm tra `services.ts` trên Windows.

## 3. Kết quả kiểm thử
- `npm run typecheck`: **Pass (0 errors)**
- `npm run lint`: **Pass (0 warnings, 0 errors)**
- `npm test`: **154/154 tests passed (27 suites, 0 fail)**
- `npm run build`: Bị khóa file `.next/trace` (`EPERM`) do `next dev` đang chạy trên máy; cần dừng dev server trước nếu muốn chạy production build.
- Kiểm tra trình duyệt tự động: Chưa kết nối được Chrome DevTools do hộp thoại `"Allow remote debugging?"` trên Chrome hết thời gian chờ.
