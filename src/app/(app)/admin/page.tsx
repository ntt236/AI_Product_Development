import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { isAdminUser } from '@/modules/admin/auth';
import { getAdminDashboardData } from '@/modules/admin/services';
import { AdminPortalView } from './admin-portal-view';

export const metadata = {
  title: 'Quản trị nội dung — EngRise Admin',
  description: 'Quản lý kho từ vựng giáo trình, đề thi TOEIC và danh sách học viên',
};

export default async function AdminPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect('/login?redirectTo=/admin');
  }

  if (!isAdminUser(user)) {
    redirect('/dashboard');
  }

  const data = await getAdminDashboardData();

  return (
    <main className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-7 pb-16">
      <AdminPortalView initialData={data} currentAdminId={user.id} />
    </main>
  );
}
