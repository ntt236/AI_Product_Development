import 'server-only';
import { z } from 'zod';
import { createAdminClient } from '@/lib/supabase/admin';
import { normalizeWord } from '@/modules/vocabulary/schedule';

/* ==========================================================================
   ZOD SCHEMAS
   ========================================================================== */

export const createCuratedVocabSchema = z.object({
  word: z.string().trim().min(1, 'Vui lòng nhập từ vựng').max(100),
  meaning_vi: z.string().trim().min(1, 'Vui lòng nhập nghĩa tiếng Việt').max(250),
  part_of_speech: z.string().trim().min(1).max(50).default('noun'),
  ipa: z.string().trim().max(80).default(''),
  example: z.string().trim().min(1, 'Vui lòng nhập câu ví dụ').max(400),
  note: z.string().trim().max(300).optional().default(''),
  level: z.enum(['pre_a1', 'a1', 'a2', 'b1', 'b2', 'c1', 'c2']).default('a2'),
  topic: z.string().trim().min(1).max(60).default('daily'),
});

export type CreateCuratedVocabInput = z.infer<typeof createCuratedVocabSchema>;

export const createAssessmentSchema = z.object({
  title: z.string().trim().min(3, 'Tên đề thi tối thiểu 3 ký tự').max(160),
  slug: z
    .string()
    .trim()
    .min(3, 'Slug tối thiểu 3 ký tự')
    .max(100)
    .regex(/^[a-z0-9-]+$/, 'Slug chỉ gồm chữ thường, số và dấu gạch ngang (-)'),
  description: z.string().trim().max(600).optional().default(''),
  assessment_type: z.enum(['toeic', 'placement', 'skill', 'lesson']).default('toeic'),
  time_limit_minutes: z.coerce.number().int().min(1).max(240).default(30),
  is_published: z.boolean().default(true),
});

export type CreateAssessmentInput = z.infer<typeof createAssessmentSchema>;

export const createQuestionSchema = z.object({
  assessment_id: z.string().uuid('ID đề thi không hợp lệ'),
  skill: z.enum(['listening', 'reading', 'grammar', 'vocabulary']).default('reading'),
  category: z.string().trim().min(1).max(60).default('toeic_part_5'),
  level: z.enum(['pre_a1', 'a1', 'a2', 'b1', 'b2', 'c1', 'c2']).default('b1'),
  difficulty: z.coerce.number().int().min(1).max(5).default(3),
  prompt: z.string().trim().min(2, 'Vui lòng nhập nội dung câu hỏi').max(1000),
  context_text: z.string().trim().max(4000).optional().default(''),
  audio_url: z.string().trim().max(500).optional().default(''),
  option_a: z.string().trim().min(1, 'Thiếu đáp án A').max(400),
  option_b: z.string().trim().min(1, 'Thiếu đáp án B').max(400),
  option_c: z.string().trim().min(1, 'Thiếu đáp án C').max(400),
  option_d: z.string().trim().max(400).optional().default(''),
  correct_option_id: z.enum(['A', 'B', 'C', 'D']).default('A'),
  explanation: z.string().trim().min(1, 'Vui lòng nhập giải thích đáp án').max(1500),
});

export type CreateQuestionInput = z.infer<typeof createQuestionSchema>;

export const createLearnerSchema = z.object({
  email: z.string().trim().email('Email không hợp lệ'),
  password: z.string().min(6, 'Mật khẩu tối thiểu 6 ký tự').max(100),
  display_name: z.string().trim().min(1, 'Vui lòng nhập tên hiển thị').max(100),
  estimated_level: z.enum(['pre_a1', 'a1', 'a2', 'b1', 'b2', 'c1', 'c2']).default('a1'),
  role: z.enum(['learner', 'admin']).default('learner'),
});

export type CreateLearnerInput = z.infer<typeof createLearnerSchema>;

export const updateLearnerSchema = z.object({
  id: z.string().uuid('ID học viên không hợp lệ'),
  display_name: z.string().trim().min(1, 'Tên hiển thị không được trống').max(100),
  estimated_level: z.enum(['pre_a1', 'a1', 'a2', 'b1', 'b2', 'c1', 'c2']),
  role: z.enum(['learner', 'admin']),
  new_password: z.string().max(100).optional().default(''),
});

export type UpdateLearnerInput = z.infer<typeof updateLearnerSchema>;

/* ==========================================================================
   TYPES
   ========================================================================== */

export interface AdminVocabItem {
  id: string;
  word: string;
  word_normalized: string;
  part_of_speech: string;
  ipa: string;
  meaning_vi: string;
  example: string;
  note: string | null;
  level: string;
  topic: string;
  created_at: string;
}

export interface AdminAssessmentItem {
  id: string;
  slug: string;
  title: string;
  description: string | null;
  assessment_type: string;
  time_limit_seconds: number | null;
  total_questions: number;
  is_published: boolean;
  created_at: string;
}

export interface AdminQuestionItem {
  id: string;
  assessment_id: string;
  position: number;
  skill: string;
  category: string;
  level: string;
  difficulty: number;
  prompt: string;
  context_text: string | null;
  audio_url: string | null;
  options: Array<{ id: string; text: string }>;
  correct_option_id: string;
  explanation: string;
}

export interface AdminLearnerItem {
  id: string;
  email: string;
  display_name: string | null;
  estimated_level: string | null;
  role: 'admin' | 'learner';
  onboarding_completed_at: string | null;
  created_at: string;
}

export interface AdminDashboardData {
  stats: {
    totalUsers: number;
    totalCuratedWords: number;
    totalUserWords: number;
    totalAssessments: number;
    totalAttempts: number;
  };
  vocabularyItems: AdminVocabItem[];
  assessments: AdminAssessmentItem[];
  learners: AdminLearnerItem[];
}

/* ==========================================================================
   SUPABASE AUTH ADMIN REST HELPER (Node 20 safe, no WebSocket needed)
   ========================================================================== */

function getSupabaseAdminRestConfig() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) {
    throw new Error('Thiếu cấu hình NEXT_PUBLIC_SUPABASE_URL hoặc SUPABASE_SERVICE_ROLE_KEY.');
  }
  return {
    url,
    headers: {
      apikey: key,
      Authorization: `Bearer ${key}`,
      'Content-Type': 'application/json',
    },
  };
}

interface SupabaseAuthUserRow {
  id: string;
  email?: string;
  app_metadata?: { role?: string };
  user_metadata?: { display_name?: string; role?: string };
  created_at: string;
}

async function listAuthUsers(): Promise<SupabaseAuthUserRow[]> {
  try {
    const { url, headers } = getSupabaseAdminRestConfig();
    const res = await fetch(`${url}/auth/v1/admin/users?per_page=200`, {
      headers,
      cache: 'no-store',
    });
    if (!res.ok) return [];
    const data = (await res.json()) as { users?: SupabaseAuthUserRow[] };
    return data.users || [];
  } catch {
    return [];
  }
}

/* ==========================================================================
   DASHBOARD AGGREGATOR
   ========================================================================== */

export async function getAdminDashboardData(): Promise<AdminDashboardData> {
  const admin = createAdminClient();

  const [
    vocabRes,
    assessmentsRes,
    profilesRes,
    userVocabCountRes,
    attemptsCountRes,
    authUsers,
  ] = await Promise.all([
    admin
      .from('vocabulary_items')
      .select('id, word, word_normalized, part_of_speech, ipa, meaning_vi, example, note, level, topic, created_at')
      .order('created_at', { ascending: false })
      .limit(200),
    admin
      .from('assessments')
      .select('id, slug, title, description, assessment_type, time_limit_seconds, total_questions, is_published, created_at')
      .order('created_at', { ascending: false }),
    admin
      .from('profiles')
      .select('id, display_name, estimated_level, onboarding_completed_at, created_at')
      .order('created_at', { ascending: false })
      .limit(200),
    admin.from('user_vocabulary').select('id', { count: 'exact', head: true }),
    admin.from('assessment_attempts').select('id', { count: 'exact', head: true }),
    listAuthUsers(),
  ]);

  const vocabularyItems = (vocabRes.data || []) as AdminVocabItem[];
  const assessments = (assessmentsRes.data || []) as AdminAssessmentItem[];
  const profileMap = new Map(
    (profilesRes.data || []).map((p) => [p.id as string, p])
  );

  // Merge authUsers + profiles for complete email & role visibility
  const learners: AdminLearnerItem[] = [];
  const seenIds = new Set<string>();

  for (const au of authUsers) {
    seenIds.add(au.id);
    const prof = profileMap.get(au.id);
    const isAdm = au.app_metadata?.role === 'admin';
    learners.push({
      id: au.id,
      email: au.email || 'N/A',
      display_name: prof?.display_name || au.user_metadata?.display_name || null,
      estimated_level: prof?.estimated_level || 'a1',
      role: isAdm ? 'admin' : 'learner',
      onboarding_completed_at: prof?.onboarding_completed_at || null,
      created_at: prof?.created_at || au.created_at,
    });
  }

  for (const prof of profilesRes.data || []) {
    if (seenIds.has(prof.id)) continue;
    learners.push({
      id: prof.id,
      email: 'N/A',
      display_name: prof.display_name,
      estimated_level: prof.estimated_level,
      role: 'learner',
      onboarding_completed_at: prof.onboarding_completed_at,
      created_at: prof.created_at,
    });
  }

  learners.sort(
    (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
  );

  return {
    stats: {
      totalUsers: learners.length,
      totalCuratedWords: vocabularyItems.length,
      totalUserWords: userVocabCountRes.count || 0,
      totalAssessments: assessments.length,
      totalAttempts: attemptsCountRes.count || 0,
    },
    vocabularyItems,
    assessments,
    learners,
  };
}

/* ==========================================================================
   VOCABULARY CRUD
   ========================================================================== */

export async function createCuratedVocabulary(input: CreateCuratedVocabInput): Promise<AdminVocabItem> {
  const parsed = createCuratedVocabSchema.parse(input);
  const wordNormalized = normalizeWord(parsed.word);
  if (!wordNormalized) {
    throw new Error('Từ vựng không hợp lệ.');
  }

  const admin = createAdminClient();
  const { data: existing } = await admin
    .from('vocabulary_items')
    .select('id')
    .eq('word_normalized', wordNormalized)
    .maybeSingle();

  if (existing) {
    throw new Error(`Từ "${parsed.word}" đã tồn tại trong kho từ vựng giáo trình.`);
  }

  const { data, error } = await admin
    .from('vocabulary_items')
    .insert({
      word: parsed.word,
      word_normalized: wordNormalized,
      part_of_speech: parsed.part_of_speech,
      ipa: parsed.ipa || '',
      meaning_vi: parsed.meaning_vi,
      example: parsed.example,
      note: parsed.note || null,
      level: parsed.level,
      topic: parsed.topic,
    })
    .select('id, word, word_normalized, part_of_speech, ipa, meaning_vi, example, note, level, topic, created_at')
    .single();

  if (error || !data) {
    throw new Error(error?.message || 'Không thể lưu từ vựng mới vào cơ sở dữ liệu.');
  }

  return data as AdminVocabItem;
}

export async function deleteCuratedVocabulary(id: string): Promise<void> {
  const admin = createAdminClient();
  const { error } = await admin.from('vocabulary_items').delete().eq('id', id);
  if (error) {
    throw new Error(error.message || 'Không thể xóa từ vựng.');
  }
}

/* ==========================================================================
   ASSESSMENTS & QUESTIONS CRUD
   ========================================================================== */

export async function createAssessment(input: CreateAssessmentInput): Promise<AdminAssessmentItem> {
  const parsed = createAssessmentSchema.parse(input);
  const admin = createAdminClient();

  const { data: existing } = await admin
    .from('assessments')
    .select('id')
    .eq('slug', parsed.slug)
    .maybeSingle();

  if (existing) {
    throw new Error(`Slug "${parsed.slug}" đã tồn tại. Vui lòng chọn slug khác.`);
  }

  const { data, error } = await admin
    .from('assessments')
    .insert({
      title: parsed.title,
      slug: parsed.slug,
      description: parsed.description || null,
      assessment_type: parsed.assessment_type,
      time_limit_seconds: parsed.time_limit_minutes * 60,
      total_questions: 0,
      is_published: parsed.is_published,
    })
    .select('id, slug, title, description, assessment_type, time_limit_seconds, total_questions, is_published, created_at')
    .single();

  if (error || !data) {
    throw new Error(error?.message || 'Không thể tạo đề thi mới.');
  }

  return data as AdminAssessmentItem;
}

export async function deleteAssessment(id: string): Promise<void> {
  const admin = createAdminClient();
  const { error } = await admin.from('assessments').delete().eq('id', id);
  if (error) {
    throw new Error(error.message || 'Không thể xóa đề thi.');
  }
}

export async function toggleAssessmentPublished(id: string, isPublished: boolean): Promise<void> {
  const admin = createAdminClient();
  const { error } = await admin
    .from('assessments')
    .update({ is_published: isPublished })
    .eq('id', id);
  if (error) {
    throw new Error(error.message || 'Không thể cập nhật trạng thái đề thi.');
  }
}

export async function getAssessmentQuestionsForAdmin(
  assessmentId: string
): Promise<AdminQuestionItem[]> {
  const admin = createAdminClient();
  const { data: questions, error } = await admin
    .from('assessment_questions')
    .select('id, assessment_id, position, skill, category, level, difficulty, prompt, context_text, audio_url, options')
    .eq('assessment_id', assessmentId)
    .order('position', { ascending: true })
    .limit(250);

  if (error || !questions) {
    throw new Error(error?.message || 'Không thể tải danh sách câu hỏi.');
  }

  const qIds = questions.map((q) => q.id);
  const answerMap = new Map<string, { correct_option_id: string; explanation: string }>();

  if (qIds.length > 0) {
    const { data: answers } = await admin
      .from('assessment_question_answers')
      .select('question_id, correct_option_id, explanation')
      .in('question_id', qIds);

    for (const ans of answers || []) {
      answerMap.set(ans.question_id, {
        correct_option_id: ans.correct_option_id,
        explanation: ans.explanation,
      });
    }
  }

  return questions.map((q) => {
    const ans = answerMap.get(q.id);
    return {
      id: q.id,
      assessment_id: q.assessment_id,
      position: q.position,
      skill: q.skill,
      category: q.category,
      level: q.level,
      difficulty: q.difficulty,
      prompt: q.prompt,
      context_text: q.context_text,
      audio_url: q.audio_url,
      options: Array.isArray(q.options) ? q.options : [],
      correct_option_id: ans?.correct_option_id || 'A',
      explanation: ans?.explanation || '',
    };
  });
}

export async function createAssessmentQuestion(
  input: CreateQuestionInput
): Promise<AdminQuestionItem> {
  const parsed = createQuestionSchema.parse(input);
  const admin = createAdminClient();

  const options: Array<{ id: string; text: string }> = [
    { id: 'A', text: parsed.option_a },
    { id: 'B', text: parsed.option_b },
    { id: 'C', text: parsed.option_c },
  ];
  if (parsed.option_d && parsed.option_d.trim().length > 0) {
    options.push({ id: 'D', text: parsed.option_d.trim() });
  } else if (parsed.correct_option_id === 'D') {
    throw new Error('Bạn chọn đáp án đúng là D nhưng chưa nhập nội dung cho đáp án D.');
  }

  // Determine next position
  const { data: lastQ } = await admin
    .from('assessment_questions')
    .select('position')
    .eq('assessment_id', parsed.assessment_id)
    .order('position', { ascending: false })
    .limit(1)
    .maybeSingle();

  const nextPosition = (lastQ?.position || 0) + 1;

  const { data: qData, error: qErr } = await admin
    .from('assessment_questions')
    .insert({
      assessment_id: parsed.assessment_id,
      position: nextPosition,
      skill: parsed.skill,
      category: parsed.category,
      level: parsed.level,
      difficulty: parsed.difficulty,
      question_type: 'multiple_choice',
      prompt: parsed.prompt,
      context_text: parsed.context_text || null,
      audio_url: parsed.audio_url || null,
      options,
    })
    .select('id, assessment_id, position, skill, category, level, difficulty, prompt, context_text, audio_url, options')
    .single();

  if (qErr || !qData) {
    throw new Error(qErr?.message || 'Không thể thêm câu hỏi.');
  }

  const { error: aErr } = await admin
    .from('assessment_question_answers')
    .insert({
      question_id: qData.id,
      correct_option_id: parsed.correct_option_id,
      explanation: parsed.explanation,
    });

  if (aErr) {
    // Rollback question if answer key insert fails
    await admin.from('assessment_questions').delete().eq('id', qData.id);
    throw new Error(aErr.message || 'Không thể lưu đáp án mật.');
  }

  // Sync total_questions count on parent assessment
  const { count } = await admin
    .from('assessment_questions')
    .select('id', { count: 'exact', head: true })
    .eq('assessment_id', parsed.assessment_id);

  await admin
    .from('assessments')
    .update({ total_questions: count || nextPosition })
    .eq('id', parsed.assessment_id);

  return {
    id: qData.id,
    assessment_id: qData.assessment_id,
    position: qData.position,
    skill: qData.skill,
    category: qData.category,
    level: qData.level,
    difficulty: qData.difficulty,
    prompt: qData.prompt,
    context_text: qData.context_text,
    audio_url: qData.audio_url,
    options,
    correct_option_id: parsed.correct_option_id,
    explanation: parsed.explanation,
  };
}

export async function deleteAssessmentQuestion(
  questionId: string,
  assessmentId: string
): Promise<number> {
  const admin = createAdminClient();
  const { error } = await admin
    .from('assessment_questions')
    .delete()
    .eq('id', questionId);

  if (error) {
    throw new Error(error.message || 'Không thể xóa câu hỏi.');
  }

  const { count } = await admin
    .from('assessment_questions')
    .select('id', { count: 'exact', head: true })
    .eq('assessment_id', assessmentId);

  const newTotal = count || 0;
  await admin
    .from('assessments')
    .update({ total_questions: newTotal })
    .eq('id', assessmentId);

  return newTotal;
}

/* ==========================================================================
   LEARNERS / USERS CRUD
   ========================================================================== */

export async function createLearnerAccount(
  input: CreateLearnerInput
): Promise<AdminLearnerItem> {
  const parsed = createLearnerSchema.parse(input);
  const { url, headers } = getSupabaseAdminRestConfig();

  const createRes = await fetch(`${url}/auth/v1/admin/users`, {
    method: 'POST',
    headers,
    body: JSON.stringify({
      email: parsed.email,
      password: parsed.password,
      email_confirm: true,
      app_metadata: { role: parsed.role },
      user_metadata: { display_name: parsed.display_name, role: parsed.role },
    }),
  });

  const created = (await createRes.json()) as SupabaseAuthUserRow & { msg?: string; message?: string };
  if (!createRes.ok || !created.id) {
    throw new Error(created.msg || created.message || 'Không thể tạo tài khoản học viên.');
  }

  const admin = createAdminClient();
  const now = new Date().toISOString();

  await admin.from('profiles').upsert(
    {
      id: created.id,
      display_name: parsed.display_name,
      native_language: 'vi',
      timezone: 'Asia/Ho_Chi_Minh',
      estimated_level: parsed.estimated_level,
      onboarding_completed_at: now,
      updated_at: now,
    },
    { onConflict: 'id' }
  );

  await admin.from('learner_preferences').upsert(
    {
      user_id: created.id,
      daily_minutes: 30,
      preferred_study_days: [1, 2, 3, 4, 5],
      updated_at: now,
    },
    { onConflict: 'user_id' }
  );

  return {
    id: created.id,
    email: parsed.email,
    display_name: parsed.display_name,
    estimated_level: parsed.estimated_level,
    role: parsed.role,
    onboarding_completed_at: now,
    created_at: created.created_at || now,
  };
}

export async function updateLearnerAccount(
  input: UpdateLearnerInput
): Promise<void> {
  const parsed = updateLearnerSchema.parse(input);
  const { url, headers } = getSupabaseAdminRestConfig();

  const authPayload: Record<string, unknown> = {
    app_metadata: { role: parsed.role },
    user_metadata: { display_name: parsed.display_name, role: parsed.role },
  };
  if (parsed.new_password && parsed.new_password.trim().length > 0) {
    if (parsed.new_password.trim().length < 6) {
      throw new Error('Mật khẩu mới phải có tối thiểu 6 ký tự.');
    }
    authPayload.password = parsed.new_password.trim();
  }

  const updRes = await fetch(`${url}/auth/v1/admin/users/${parsed.id}`, {
    method: 'PUT',
    headers,
    body: JSON.stringify(authPayload),
  });
  if (!updRes.ok) {
    throw new Error('Không thể cập nhật thông tin tài khoản trên Supabase Auth.');
  }

  const admin = createAdminClient();
  const { error } = await admin
    .from('profiles')
    .update({
      display_name: parsed.display_name,
      estimated_level: parsed.estimated_level,
      updated_at: new Date().toISOString(),
    })
    .eq('id', parsed.id);

  if (error) {
    throw new Error(error.message || 'Không thể cập nhật hồ sơ học viên.');
  }
}

export async function deleteLearnerAccount(
  targetUserId: string,
  currentAdminId: string
): Promise<void> {
  if (targetUserId === currentAdminId) {
    throw new Error('Không thể tự xóa tài khoản quản trị đang đăng nhập.');
  }

  const { url, headers } = getSupabaseAdminRestConfig();
  const delRes = await fetch(`${url}/auth/v1/admin/users/${targetUserId}`, {
    method: 'DELETE',
    headers,
  });

  if (!delRes.ok) {
    throw new Error('Không thể xóa tài khoản người dùng.');
  }
}
