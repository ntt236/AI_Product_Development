import type { User } from '@supabase/supabase-js';
import { createClient } from '@/lib/supabase/server';

export function isAdminUser(user: User | null | undefined): boolean {
  if (!user) return false;
  return user.app_metadata?.role === 'admin';
}

export async function requireAdminUser(): Promise<User> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user || !isAdminUser(user)) {
    throw new Error('Không có quyền truy cập quản trị hệ thống.');
  }

  return user;
}
