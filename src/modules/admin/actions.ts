'use server';

import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { requireAdminUser } from './auth';
import {
  createCuratedVocabulary,
  deleteCuratedVocabulary,
  createAssessment,
  deleteAssessment,
  toggleAssessmentPublished,
  getAssessmentQuestionsForAdmin,
  createAssessmentQuestion,
  deleteAssessmentQuestion,
  createLearnerAccount,
  updateLearnerAccount,
  deleteLearnerAccount,
  type AdminVocabItem,
  type AdminAssessmentItem,
  type AdminQuestionItem,
  type AdminLearnerItem,
  type CreateCuratedVocabInput,
  type CreateAssessmentInput,
  type CreateQuestionInput,
  type CreateLearnerInput,
  type UpdateLearnerInput,
} from './services';

function formatActionError(err: unknown, fallback: string): string {
  if (err instanceof z.ZodError) {
    return err.issues[0]?.message || 'Dữ liệu không hợp lệ.';
  }
  return err instanceof Error ? err.message : fallback;
}

/* ==========================================================================
   VOCABULARY ACTIONS
   ========================================================================== */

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
    return { success: false, error: formatActionError(err, 'Lỗi khi thêm từ vựng.') };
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
    return { success: false, error: formatActionError(err, 'Lỗi khi xóa từ vựng.') };
  }
}

/* ==========================================================================
   ASSESSMENT & QUESTION ACTIONS
   ========================================================================== */

export async function createAssessmentAction(
  input: CreateAssessmentInput
): Promise<{ success: boolean; item?: AdminAssessmentItem; error?: string }> {
  try {
    await requireAdminUser();
    const item = await createAssessment(input);
    revalidatePath('/admin');
    revalidatePath('/toeic');
    revalidatePath('/assessment');
    return { success: true, item };
  } catch (err) {
    return { success: false, error: formatActionError(err, 'Lỗi khi tạo đề thi mới.') };
  }
}

export async function deleteAssessmentAction(
  id: string
): Promise<{ success: boolean; error?: string }> {
  try {
    await requireAdminUser();
    if (!id) return { success: false, error: 'Thiếu ID đề thi.' };
    await deleteAssessment(id);
    revalidatePath('/admin');
    revalidatePath('/toeic');
    revalidatePath('/assessment');
    return { success: true };
  } catch (err) {
    return { success: false, error: formatActionError(err, 'Lỗi khi xóa đề thi.') };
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
    return { success: false, error: formatActionError(err, 'Lỗi khi cập nhật đề thi.') };
  }
}

export async function getAssessmentQuestionsAction(
  assessmentId: string
): Promise<{ success: boolean; questions?: AdminQuestionItem[]; error?: string }> {
  try {
    await requireAdminUser();
    const questions = await getAssessmentQuestionsForAdmin(assessmentId);
    return { success: true, questions };
  } catch (err) {
    return { success: false, error: formatActionError(err, 'Lỗi khi tải danh sách câu hỏi.') };
  }
}

export async function createAssessmentQuestionAction(
  input: CreateQuestionInput
): Promise<{ success: boolean; question?: AdminQuestionItem; error?: string }> {
  try {
    await requireAdminUser();
    const question = await createAssessmentQuestion(input);
    revalidatePath('/admin');
    revalidatePath('/toeic');
    return { success: true, question };
  } catch (err) {
    return { success: false, error: formatActionError(err, 'Lỗi khi thêm câu hỏi.') };
  }
}

export async function deleteAssessmentQuestionAction(
  questionId: string,
  assessmentId: string
): Promise<{ success: boolean; totalQuestions?: number; error?: string }> {
  try {
    await requireAdminUser();
    const totalQuestions = await deleteAssessmentQuestion(questionId, assessmentId);
    revalidatePath('/admin');
    revalidatePath('/toeic');
    return { success: true, totalQuestions };
  } catch (err) {
    return { success: false, error: formatActionError(err, 'Lỗi khi xóa câu hỏi.') };
  }
}

/* ==========================================================================
   LEARNER / USER MANAGEMENT ACTIONS
   ========================================================================== */

export async function createLearnerAccountAction(
  input: CreateLearnerInput
): Promise<{ success: boolean; learner?: AdminLearnerItem; error?: string }> {
  try {
    await requireAdminUser();
    const learner = await createLearnerAccount(input);
    revalidatePath('/admin');
    return { success: true, learner };
  } catch (err) {
    return { success: false, error: formatActionError(err, 'Lỗi khi tạo tài khoản học viên.') };
  }
}

export async function updateLearnerAccountAction(
  input: UpdateLearnerInput
): Promise<{ success: boolean; error?: string }> {
  try {
    await requireAdminUser();
    await updateLearnerAccount(input);
    revalidatePath('/admin');
    return { success: true };
  } catch (err) {
    return { success: false, error: formatActionError(err, 'Lỗi khi cập nhật tài khoản.') };
  }
}

export async function deleteLearnerAccountAction(
  targetUserId: string
): Promise<{ success: boolean; error?: string }> {
  try {
    const currentAdmin = await requireAdminUser();
    await deleteLearnerAccount(targetUserId, currentAdmin.id);
    revalidatePath('/admin');
    return { success: true };
  } catch (err) {
    return { success: false, error: formatActionError(err, 'Lỗi khi xóa tài khoản.') };
  }
}
