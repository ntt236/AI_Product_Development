'use server';

import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { requireAdminUser } from './auth';
import {
  createCuratedVocabulary,
  deleteCuratedVocabulary,
  toggleAssessmentPublished,
  type AdminVocabItem,
  type CreateCuratedVocabInput,
} from './services';

export async function createCuratedVocabularyAction(
  input: CreateCuratedVocabInput
): Promise<{ success: boolean; item?: AdminVocabItem; error?: string }> {
  try {
    await requireAdminUser();
    const item = await createCuratedVocabulary(input);
    revalidatePath('/admin');
    revalidatePath('/vocabulary');
    return { success: true, item };
  } catch (err) {
    if (err instanceof z.ZodError) {
      return { success: false, error: err.issues[0]?.message || 'Dữ liệu không hợp lệ.' };
    }
    return {
      success: false,
      error: err instanceof Error ? err.message : 'Lỗi khi thêm từ vựng.',
    };
  }
}

export async function deleteCuratedVocabularyAction(
  id: string
): Promise<{ success: boolean; error?: string }> {
  try {
    await requireAdminUser();
    if (!id) return { success: false, error: 'Thiếu ID từ vựng.' };
    await deleteCuratedVocabulary(id);
    revalidatePath('/admin');
    revalidatePath('/vocabulary');
    return { success: true };
  } catch (err) {
    return {
      success: false,
      error: err instanceof Error ? err.message : 'Lỗi khi xóa từ vựng.',
    };
  }
}

export async function toggleAssessmentPublishedAction(
  id: string,
  isPublished: boolean
): Promise<{ success: boolean; error?: string }> {
  try {
    await requireAdminUser();
    if (!id) return { success: false, error: 'Thiếu ID đề thi.' };
    await toggleAssessmentPublished(id, isPublished);
    revalidatePath('/admin');
    revalidatePath('/toeic');
    revalidatePath('/assessment');
    return { success: true };
  } catch (err) {
    return {
      success: false,
      error: err instanceof Error ? err.message : 'Lỗi khi cập nhật đề thi.',
    };
  }
}
