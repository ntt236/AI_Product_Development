# EngRise — Adaptive English Learning Platform

[![CI](https://github.com/ntt236/AI_Product_Development/actions/workflows/ci.yml/badge.svg)](https://github.com/ntt236/AI_Product_Development/actions/workflows/ci.yml)
[![Next.js](https://img.shields.io/badge/Next.js-15.5-000000?logo=nextdotjs&logoColor=white)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-19-20232A?logo=react&logoColor=61DAFB)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.8-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3.4-38B2AC?logo=tailwind-css&logoColor=white)](https://tailwindcss.com/)
[![Supabase](https://img.shields.io/badge/Supabase-PostgreSQL-3ECF8E?logo=supabase&logoColor=white)](https://supabase.com/)

Web application học tiếng Anh cá nhân hóa chuẩn **CEFR** và luyện thi **TOEIC (ETS)**, xây dựng theo kiến trúc **Modular Monolith** với Next.js App Router, Supabase (PostgreSQL + RLS) và Google Gemini AI.

---

## Table of Contents

- [Features](#features)
- [Architecture](#architecture)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Prerequisites](#prerequisites)
- [Getting Started](#getting-started)
- [Demo Accounts](#demo-accounts)
- [Environment Variables](#environment-variables)
- [Available Scripts](#available-scripts)
- [Testing](#testing)
- [Security](#security)
- [License](#license)

---

## Features

- **Authentication & Learner Onboarding**: Đăng ký/đăng nhập qua Supabase Auth, bảo vệ route bằng SSR Middleware, thiết lập mục tiêu học tập và quỹ thời gian hàng ngày.
- **CEFR Placement Assessment**: Bài kiểm tra năng lực 4 kỹ năng (*Vocabulary, Grammar, Reading, Listening*) với tự động lưu tiến độ, chấm điểm server-side và ước lượng cấp độ CEFR (`Pre-A1` – `C1`).
- **Personalized Learning Path & Daily Plan**: Khởi tạo lộ trình 3 Milestones theo trình độ hiện tại, sinh danh sách nhiệm vụ học theo ngày, hỗ trợ thay đổi thứ tự bài học và ghi nhận thời lượng thực tế.
- **Learning Streak Engine**: Tính toán và cập nhật chuỗi ngày học liên tiếp theo múi giờ địa phương (`Asia/Ho_Chi_Minh`) dựa trên hoạt động học tập thực tế.
- **Vocabulary Notebook & Spaced Repetition**: Quản lý sổ từ vựng cá nhân, Flashcard tích hợp phát âm (`Web Speech API`), đánh giá 4 mức độ ghi nhớ (*Quên / Khó / Tốt / Dễ*) và lịch ôn tập giãn cách (`1d → 3d → 7d → 14d → 30d`).
- **Four Skills Practice & AI Tutor**: Luyện tập Listening, Reading, Writing và Speaking (Voice Studio) tích hợp chấm chữa và giải thích ngữ cảnh bằng Google Gemini AI có giới hạn tần suất (rate limiting).
- **TOEIC Mock Exams (ETS Format)**: Hệ thống đề thi đầy đủ 7 Part (200 câu, 120 phút), Mini Test và luyện từng Part; hỗ trợ audio phân đoạn theo từng câu/nhóm câu, quy đổi điểm **10–990** (Listening 5–495, Reading 5–495) và phân tích điểm yếu theo từng Part.

---

## Architecture

Ứng dụng tuân theo mô hình **Modular Monolith**:

- **Presentation Layer (`src/app`, `src/components`)**: Next.js App Router với Server Components làm entry point, Client Components cho tương tác UI, tách biệt hoàn toàn logic nghiệp vụ khỏi tầng giao diện.
- **Domain Modules (`src/modules/*`)**: Mỗi domain (`auth`, `assessment`, `learning-path`, `daily-plan`, `vocabulary`, `skills`, `toeic`, `streak`, `ai-tutor`, `profile`, `onboarding`) đóng gói đầy đủ `types`, `services`, `actions` (Server Actions) và `scoring/validation`.
- **Infrastructure Layer (`src/lib`)**:
  - `supabase/`: Phân tách rõ Browser Client, SSR Server Client và Admin Client (`service_role`).
  - `ai/`: Provider adapter pattern hỗ trợ cấu hình LLM (`gemini` / `openai`), structured JSON parsing, timeout và fallback an toàn.
- **Deterministic Core vs. AI Layer**: Toàn bộ điểm số, quyền truy cập, trạng thái bài thi và lịch ôn tập được xử lý xác định trên server; AI chỉ đảm nhiệm phân tích sư phạm, gợi ý và giải thích.

---

## Tech Stack

| Category | Technology |
| :--- | :--- |
| **Framework** | Next.js `15.5.27` (App Router), React `19.0.0` |
| **Language** | TypeScript `5.8.2` (`strict: true`) |
| **Styling** | Tailwind CSS `3.4.17`, `class-variance-authority`, `clsx`, `tailwind-merge`, `lucide-react` |
| **Validation** | Zod `4.6.6` |
| **Database & Auth** | Supabase (`@supabase/ssr`, `@supabase/supabase-js`), PostgreSQL |
| **AI Integration** | Google Gemini API (`gemini-3.5-flash-lite`) |
| **Testing & Tooling** | Node.js Test Runner (`node:test`), `tsx`, ESLint (`eslint-config-next`) |

---

## Project Structure

```text
.
├── data/                       # Dữ liệu đề thi TOEIC (JSON)
├── docs/                       # Tài liệu kỹ thuật, kiến trúc & data flows
├── public/
│   ├── audio/                  # Tài nguyên audio luyện nghe & TOEIC phân đoạn
│   └── images/                 # Hình ảnh Part 1 & tài liệu đọc hiểu
├── scripts/                    # Script seed database, xử lý audio & kiểm tra module
├── supabase/
│   └── migrations/             # SQL migrations, RLS policies, triggers & RPC functions
├── tests/                      # Automated unit & lifecycle test suites
└── src/
    ├── app/
    │   ├── (auth)/             # /login, /register
    │   └── (app)/              # Authenticated routes (/dashboard, /daily-plan, /learning-path,
    │                           # /skills, /toeic, /vocabulary, /assessment, /onboarding)
    ├── components/
    │   ├── auth/               # Auth-related UI components
    │   ├── layout/             # AppShell (Sidebar + Header), RoadmapTabs, Navbar
    │   └── ui/                 # Reusable UI primitives (Button, Card, Badge, Input, Progress...)
    ├── lib/
    │   ├── ai/                 # AI provider adapters, prompts & rate limiter
    │   └── supabase/           # Supabase client/server/admin utilities
    └── modules/                # Domain business logic (11 isolated modules)
```

---

## Prerequisites

- **Node.js**: `>= 20.17.0` (khuyến nghị Node.js 20 LTS)
- **npm**: `>= 10.x`
- **Supabase Project**: PostgreSQL instance đã bật Supabase Auth và áp dụng các migrations trong `supabase/migrations/`

---

## Getting Started

1. **Clone repository**
   ```bash
   git clone https://github.com/ntt236/AI_Product_Development.git
   cd AI_Product_Development
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure environment variables**
   ```bash
   cp .env.example .env.local
   ```
   Cập nhật các giá trị thực tế trong `.env.local` (xem mục [Environment Variables](#environment-variables)).

4. **Apply database migrations**
   Chạy tuần tự các file SQL trong thư mục `supabase/migrations/` trên Supabase SQL Editor hoặc thông qua Supabase CLI.

5. **Run the development server**
   ```bash
   npm run dev
   ```
   Ứng dụng chạy mặc định tại `http://localhost:3000`.

---

## Demo Accounts

Các tài khoản mẫu đã được khởi tạo sẵn trên môi trường demo để kiểm thử nhanh toàn bộ luồng chức năng:

| Role | Email | Password | Permissions |
| :--- | :--- | :--- | :--- |
| **Admin** | `admin@engrise.dev` | `Admin@123456` | Học viên (`B2`) + Truy cập `/admin` (quản lý từ vựng giáo trình, xuất bản/ẩn đề thi TOEIC, xem học viên) |
| **User / Learner** | `user@engrise.dev` | `User@123456` | Học viên (`A2`) — đầy đủ luồng học tập, Flashcards, 4 Kỹ năng & TOEIC |

> Bạn cũng có thể đăng ký tài khoản mới trực tiếp tại `/register` để trải nghiệm đầy đủ luồng Onboarding và Placement Test từ đầu.

---

## Environment Variables

| Variable | Required | Scope | Description |
| :--- | :---: | :---: | :--- |
| `NEXT_PUBLIC_SUPABASE_URL` | Yes | Public | URL của Supabase project |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Yes | Public | Supabase Anon / Publishable key |
| `SUPABASE_SERVICE_ROLE_KEY` | Yes | Server-only | Service role key dùng cho chấm điểm server-side và truy xuất đáp án mật |
| `AI_PROVIDER` | No | Server-only | Nhà cung cấp AI (`gemini` hoặc `openai`, mặc định `gemini`) |
| `GEMINI_API_KEY` | Conditional | Server-only | API key cho Google Gemini (bắt buộc khi `AI_PROVIDER=gemini`) |
| `OPENAI_API_KEY` | Conditional | Server-only | API key cho OpenAI (bắt buộc khi `AI_PROVIDER=openai`) |

> Không commit `.env.local` hoặc bất kỳ secret key nào vào hệ thống quản lý phiên bản.

---

## Available Scripts

| Command | Description |
| :--- | :--- |
| `npm run dev` | Khởi chạy Next.js development server (`localhost:3000`) |
| `npm run build` | Build ứng dụng tối ưu cho môi trường production |
| `npm run start` | Khởi chạy production server sau khi build |
| `npm run typecheck` | Kiểm tra kiểu dữ liệu toàn dự án bằng `tsc --noEmit` |
| `npm run lint` | Kiểm tra quy tắc mã nguồn bằng ESLint (`next lint`) |
| `npm test` | Chạy toàn bộ test suite (`node tests/run_tests.mjs`) |

---

## Testing

Dự án sử dụng `node:test` kết hợp `tsx` cho kiểm thử đơn vị và kiểm thử vòng đời nghiệp vụ (Auth/Profile, Assessment Scoring, Learning Path, Daily Plan, Streak Timezone, AI Tutor Rate Limiter, Vocabulary Spaced Repetition, Four Skills và TOEIC Lifecycle/RLS):

```bash
npm test
npm run typecheck
npm run lint
```

---

## Security

- **Row Level Security (RLS)**: Kích hoạt trên toàn bộ bảng dữ liệu người dùng, cô lập theo `auth.uid()`.
- **Answer Key Protection**: Đáp án bài đánh giá đầu vào và đề thi TOEIC được tách bảng riêng với `FORCE ROW LEVEL SECURITY`, thu hồi quyền truy cập từ `anon`/`authenticated` và chỉ đọc thông qua `service_role` ở server.
- **Anti-Tampering & Idempotency**: Sử dụng PostgreSQL Triggers, Partial Unique Indexes và hàm RPC `SECURITY DEFINER` (`SET search_path = ''`, khóa dòng `FOR UPDATE`) để ngăn chặn sửa điểm phía client, chống IDOR và chống ghi trùng khi gửi đồng thời.
- **Input Validation**: Toàn bộ payload gửi lên Server Actions đều được xác thực nghiêm ngặt bằng Zod schema.

---

## License

Private repository — All rights reserved.
