import 'server-only';
import { z } from 'zod';
import { createAdminClient } from '@/lib/supabase/admin';
import { normalizeWord } from '@/modules/vocabulary/schedule';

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
  assessment_type: string;
  total_questions: number;
  is_published: boolean;
  created_at: string;
}

export interface AdminLearnerItem {
  id: string;
  display_name: string | null;
  estimated_level: string | null;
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

export async function getAdminDashboardData(): Promise<AdminDashboardData> {
  const admin = createAdminClient();

  const [
    vocabRes,
    assessmentsRes,
    learnersRes,
    userVocabCountRes,
    attemptsCountRes,
  ] = await Promise.all([
    admin
      .from('vocabulary_items')
      .select('id, word, word_normalized, part_of_speech, ipa, meaning_vi, example, note, level, topic, created_at')
      .order('created_at', { ascending: false })
      .limit(200),
    admin
      .from('assessments')
      .select('id, slug, title, assessment_type, total_questions, is_published, created_at')
      .order('created_at', { ascending: false }),
    admin
      .from('profiles')
      .select('id, display_name, estimated_level, onboarding_completed_at, created_at')
      .order('created_at', { ascending: false })
      .limit(100),
    admin.from('user_vocabulary').select('id', { count: 'exact', head: true }),
    admin.from('assessment_attempts').select('id', { count: 'exact', head: true }),
  ]);

  const vocabularyItems = (vocabRes.data || []) as AdminVocabItem[];
  const assessments = (assessmentsRes.data || []) as AdminAssessmentItem[];
  const learners = (learnersRes.data || []) as AdminLearnerItem[];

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
