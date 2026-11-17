'use client';

import React, { Suspense, useState, useTransition } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { signInAction } from '@/modules/auth/actions';
import { AlertCircle, Lock, Mail, ArrowRight, BookOpen } from 'lucide-react';

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectTo = searchParams.get('redirectTo') || '/dashboard';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!email || !password) {
      setError('Vui lòng nhập đầy đủ email và mật khẩu.');
      return;
    }

    startTransition(async () => {
      const result = await signInAction({ email, password });
      if (!result.success) {
        setError(result.error || 'Đăng nhập không thành công.');
      } else {
        router.push(redirectTo);
        router.refresh();
      }
    });
  };

  return (
    <div className="space-y-4">
      {error && (
        <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-slate-700 flex items-center gap-1.5" htmlFor="email">
            <Mail className="w-3.5 h-3.5 text-slate-400" />
            <span>Email</span>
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
            <span>Mật khẩu</span>
          </label>
          <Input
            id="password"
            type="password"
            placeholder="••••••••"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            disabled={isPending}
            required
            autoComplete="current-password"
          />
        </div>

        <Button
          type="submit"
          isLoading={isPending}
          className="w-full mt-2"
        >
          <span>Đăng nhập</span>
          <ArrowRight className="w-4 h-4" />
        </Button>
      </form>

      <div className="text-center text-xs text-slate-500 pt-2">
        Chưa có tài khoản?{' '}
        <Link href="/register" className="text-[#2563EB] hover:underline font-semibold">
          Đăng ký ngay
        </Link>
      </div>
    </div>
  );
}

export default function LoginPage() {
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
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">Đăng nhập tài khoản</h1>
          <p className="text-xs text-slate-500">
            Chào mừng trở lại! Tiếp tục hành trình học tiếng Anh của bạn.
          </p>
        </div>

        <Card>
          <CardContent className="p-6 sm:p-8">
            <Suspense fallback={<div className="text-center text-xs text-slate-500 py-6">Đang tải biểu mẫu...</div>}>
              <LoginForm />
            </Suspense>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
