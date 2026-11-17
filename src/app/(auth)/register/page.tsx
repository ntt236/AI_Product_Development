'use client';

import React, { useState, useTransition } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { signUpAction } from '@/modules/auth/actions';
import { AlertCircle, CheckCircle2, Lock, Mail, User, ArrowRight, BookOpen } from 'lucide-react';

export default function RegisterPage() {
  const router = useRouter();

  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [emailVerificationNotice, setEmailVerificationNotice] = useState(false);
  const [isPending, startTransition] = useTransition();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!email || !password) {
      setError('Vui lòng nhập đầy đủ email và mật khẩu.');
      return;
    }

    if (password.length < 6) {
      setError('Mật khẩu phải có tối thiểu 6 ký tự.');
      return;
    }

    startTransition(async () => {
      const result = await signUpAction({
        email,
        password,
        displayName: displayName || undefined,
      });

      if (!result.success) {
        setError(result.error || 'Đăng ký không thành công.');
      } else {
        if (result.requireEmailVerification) {
          setEmailVerificationNotice(true);
        } else {
          router.push('/onboarding');
          router.refresh();
        }
      }
    });
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-[#F8FAFC]">
      <div className="w-full max-w-md space-y-6">
        <div className="text-center space-y-2">
          <Link href="/" className="inline-flex items-center gap-2.5 text-xl font-extrabold tracking-tight text-slate-900">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#2563EB] text-white shadow-sm">
              <BookOpen className="h-5 w-5" />
            </span>
            <span>EngRise</span>
          </Link>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">Tạo tài khoản mới</h1>
          <p className="text-xs text-slate-500">
            Bắt đầu hành trình học tiếng Anh cá nhân hóa ngay hôm nay
          </p>
        </div>

        <Card>
          <CardContent className="p-6 sm:p-8 space-y-4">
            {error && (
              <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {emailVerificationNotice ? (
              <div className="space-y-4 text-center py-2">
                <div className="w-12 h-12 mx-auto rounded-full bg-[#ECFDF5] border border-emerald-200 flex items-center justify-center text-[#059669]">
                  <CheckCircle2 className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900">Đăng ký thành công!</h3>
                  <p className="text-xs text-slate-600 mt-2 leading-relaxed">
                    Hệ thống đã gửi liên kết xác nhận tới <strong className="text-slate-900">{email}</strong>.
                    Vui lòng kiểm tra hộp thư đến (hoặc thư mục Spam) và nhấn vào liên kết xác minh để kích hoạt tài khoản.
                  </p>
                </div>
                <Button asChild className="w-full">
                  <Link href="/login">Chuyển tới Đăng nhập</Link>
                </Button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-700 flex items-center gap-1.5" htmlFor="displayName">
                    <User className="w-3.5 h-3.5 text-slate-400" />
                    <span>Tên hiển thị (Tùy chọn)</span>
                  </label>
                  <Input
                    id="displayName"
                    type="text"
                    placeholder="Ví dụ: Triều"
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    disabled={isPending}
                    autoComplete="name"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-700 flex items-center gap-1.5" htmlFor="email">
                    <Mail className="w-3.5 h-3.5 text-slate-400" />
                    <span>Email <span className="text-red-500">*</span></span>
                  </label>
                  <Input
                    id="email"
                    type="email"
                    placeholder="name@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    disabled={isPending}
                    required
                    autoComplete="email"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-700 flex items-center gap-1.5" htmlFor="password">
                    <Lock className="w-3.5 h-3.5 text-slate-400" />
                    <span>Mật khẩu (Tối thiểu 6 ký tự) <span className="text-red-500">*</span></span>
                  </label>
                  <Input
                    id="password"
                    type="password"
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    disabled={isPending}
                    required
                    autoComplete="new-password"
                  />
                </div>

                <Button
                  type="submit"
                  isLoading={isPending}
                  className="w-full mt-2"
                >
                  <span>Tạo tài khoản</span>
                  <ArrowRight className="w-4 h-4" />
                </Button>
              </form>
            )}

            {!emailVerificationNotice && (
              <div className="text-center text-xs text-slate-500 pt-2">
                Đã có tài khoản?{' '}
                <Link href="/login" className="text-[#2563EB] hover:underline font-semibold">
                  Đăng nhập
                </Link>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
