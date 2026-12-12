'use client';

import React, { useState, useTransition } from 'react';
import {
  ShieldCheck,
  BookMarked,
  Award,
  Users,
  Plus,
  Trash2,
  Search,
  Volume2,
  CheckCircle2,
  AlertCircle,
  Eye,
  EyeOff,
  FileText,
  ListChecks,
  UserPlus,
  Pencil,
  X,
  Loader2,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import type {
  AdminDashboardData,
  AdminVocabItem,
  AdminAssessmentItem,
  AdminQuestionItem,
  AdminLearnerItem,
} from '@/modules/admin/services';
import {
  createCuratedVocabularyAction,
  deleteCuratedVocabularyAction,
  createAssessmentAction,
  deleteAssessmentAction,
  toggleAssessmentPublishedAction,
  getAssessmentQuestionsAction,
  createAssessmentQuestionAction,
  deleteAssessmentQuestionAction,
  createLearnerAccountAction,
  updateLearnerAccountAction,
  deleteLearnerAccountAction,
} from '@/modules/admin/actions';

interface AdminPortalViewProps {
  initialData: AdminDashboardData;
  currentAdminId: string;
}

type CefrLevel = 'pre_a1' | 'a1' | 'a2' | 'b1' | 'b2' | 'c1' | 'c2';

function slugify(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);
}

export function AdminPortalView({ initialData, currentAdminId }: AdminPortalViewProps) {
  const [activeTab, setActiveTab] = useState<'vocabulary' | 'assessments' | 'learners'>('vocabulary');
  const [vocabItems, setVocabItems] = useState<AdminVocabItem[]>(initialData.vocabularyItems);
  const [assessments, setAssessments] = useState<AdminAssessmentItem[]>(initialData.assessments);
  const [learners, setLearners] = useState<AdminLearnerItem[]>(initialData.learners);
  const [searchQuery, setSearchQuery] = useState('');
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [isPending, startTransition] = useTransition();

  // ---------------- Vocabulary Form State ----------------
  const [word, setWord] = useState('');
  const [meaningVi, setMeaningVi] = useState('');
  const [partOfSpeech, setPartOfSpeech] = useState('noun');
  const [ipa, setIpa] = useState('');
  const [vocabLevel, setVocabLevel] = useState<CefrLevel>('a2');
  const [topic, setTopic] = useState('daily');
  const [example, setExample] = useState('');
  const [note, setNote] = useState('');

  // ---------------- Assessment Form & Question Bank State ----------------
  const [examTitle, setExamTitle] = useState('');
  const [examSlug, setExamSlug] = useState('');
  const [examDesc, setExamDesc] = useState('');
  const [examType, setExamType] = useState<'toeic' | 'placement' | 'skill' | 'lesson'>('toeic');
  const [examMinutes, setExamMinutes] = useState('30');
  const [examPublished, setExamPublished] = useState(true);

  const [selectedAssessment, setSelectedAssessment] = useState<AdminAssessmentItem | null>(null);
  const [examQuestions, setExamQuestions] = useState<AdminQuestionItem[]>([]);
  const [loadingQuestions, setLoadingQuestions] = useState(false);

  // Add Question Form State
  const [qSkill, setQSkill] = useState<'listening' | 'reading' | 'grammar' | 'vocabulary'>('reading');
  const [qCategory, setQCategory] = useState('toeic_part_5');
  const [qLevel, setQLevel] = useState<CefrLevel>('b1');
  const [qPrompt, setQPrompt] = useState('');
  const [qContext, setQContext] = useState('');
  const [qAudioUrl, setQAudioUrl] = useState('');
  const [qOptA, setQOptA] = useState('');
  const [qOptB, setQOptB] = useState('');
  const [qOptC, setQOptC] = useState('');
  const [qOptD, setQOptD] = useState('');
  const [qCorrect, setQCorrect] = useState<'A' | 'B' | 'C' | 'D'>('A');
  const [qExplanation, setQExplanation] = useState('');

  // ---------------- Learner Form & Edit Modal State ----------------
  const [newUserEmail, setNewUserEmail] = useState('');
  const [newUserPassword, setNewUserPassword] = useState('');
  const [newUserName, setNewUserName] = useState('');
  const [newUserLevel, setNewUserLevel] = useState<CefrLevel>('a1');
  const [newUserRole, setNewUserRole] = useState<'learner' | 'admin'>('learner');

  const [editingLearner, setEditingLearner] = useState<AdminLearnerItem | null>(null);
  const [editName, setEditName] = useState('');
  const [editLevel, setEditLevel] = useState<CefrLevel>('a1');
  const [editRole, setEditRole] = useState<'learner' | 'admin'>('learner');
  const [editPassword, setEditPassword] = useState('');

  const notify = (type: 'success' | 'error', text: string) => {
    setFeedback({ type, text });
    setTimeout(() => setFeedback(null), 5000);
  };

  const speakWord = (text: string) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    try {
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text);
      u.lang = 'en-US';
      u.rate = 0.92;
      window.speechSynthesis.speak(u);
    } catch {
      // Ignore speech errors
    }
  };

  /* ========================================================================
     HANDLERS: VOCABULARY
     ======================================================================== */
  const handleAddVocab = (e: React.FormEvent) => {
    e.preventDefault();
    startTransition(async () => {
      const res = await createCuratedVocabularyAction({
        word,
        meaning_vi: meaningVi,
        part_of_speech: partOfSpeech,
        ipa,
        level: vocabLevel,
        topic,
        example,
        note,
      });

      if (!res.success || !res.item) {
        notify('error', res.error || 'Không thể thêm từ vựng.');
        return;
      }

      setVocabItems((prev) => [res.item!, ...prev]);
      setWord('');
      setMeaningVi('');
      setIpa('');
      setExample('');
      setNote('');
      notify('success', `Đã thêm từ "${res.item.word}" vào kho từ vựng giáo trình.`);
    });
  };

  const handleDeleteVocab = (item: AdminVocabItem) => {
    if (!window.confirm(`Xóa từ "${item.word}" khỏi kho từ vựng giáo trình?`)) return;
    startTransition(async () => {
      const res = await deleteCuratedVocabularyAction(item.id);
      if (!res.success) {
        notify('error', res.error || 'Không thể xóa từ vựng.');
        return;
      }
      setVocabItems((prev) => prev.filter((v) => v.id !== item.id));
      notify('success', `Đã xóa từ "${item.word}".`);
    });
  };

  /* ========================================================================
     HANDLERS: ASSESSMENTS & QUESTIONS
     ======================================================================== */
  const handleCreateExam = (e: React.FormEvent) => {
    e.preventDefault();
    startTransition(async () => {
      const res = await createAssessmentAction({
        title: examTitle,
        slug: examSlug || slugify(examTitle),
        description: examDesc,
        assessment_type: examType,
        time_limit_minutes: Number(examMinutes) || 30,
        is_published: examPublished,
      });

      if (!res.success || !res.item) {
        notify('error', res.error || 'Không thể tạo đề thi mới.');
        return;
      }

      setAssessments((prev) => [res.item!, ...prev]);
      setExamTitle('');
      setExamSlug('');
      setExamDesc('');
      notify('success', `Đã tạo đề thi "${res.item.title}". Bấm "Quản lý câu hỏi" để thêm câu hỏi.`);
    });
  };

  const handleTogglePublish = (assessment: AdminAssessmentItem) => {
    const nextState = !assessment.is_published;
    startTransition(async () => {
      const res = await toggleAssessmentPublishedAction(assessment.id, nextState);
      if (!res.success) {
        notify('error', res.error || 'Không thể cập nhật trạng thái đề thi.');
        return;
      }
      setAssessments((prev) =>
        prev.map((a) => (a.id === assessment.id ? { ...a, is_published: nextState } : a))
      );
      notify('success', `${nextState ? 'Đã xuất bản' : 'Đã ẩn'} đề "${assessment.title}".`);
    });
  };

  const handleDeleteExam = (assessment: AdminAssessmentItem) => {
    if (
      !window.confirm(
        `Xóa vĩnh viễn đề "${assessment.title}" cùng toàn bộ ${assessment.total_questions} câu hỏi bên trong?`
      )
    ) {
      return;
    }
    startTransition(async () => {
      const res = await deleteAssessmentAction(assessment.id);
      if (!res.success) {
        notify('error', res.error || 'Không thể xóa đề thi.');
        return;
      }
      setAssessments((prev) => prev.filter((a) => a.id !== assessment.id));
      if (selectedAssessment?.id === assessment.id) {
        setSelectedAssessment(null);
        setExamQuestions([]);
      }
      notify('success', `Đã xóa đề "${assessment.title}".`);
    });
  };

  const handleOpenQuestions = async (assessment: AdminAssessmentItem) => {
    setSelectedAssessment(assessment);
    setLoadingQuestions(true);
    const res = await getAssessmentQuestionsAction(assessment.id);
    setLoadingQuestions(false);
    if (!res.success) {
      notify('error', res.error || 'Không thể tải danh sách câu hỏi.');
      return;
    }
    setExamQuestions(res.questions || []);
  };

  const handleAddQuestion = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedAssessment) return;
    startTransition(async () => {
      const res = await createAssessmentQuestionAction({
        assessment_id: selectedAssessment.id,
        skill: qSkill,
        category: qCategory,
        level: qLevel,
        difficulty: 3,
        prompt: qPrompt,
        context_text: qContext,
        audio_url: qAudioUrl,
        option_a: qOptA,
        option_b: qOptB,
        option_c: qOptC,
        option_d: qOptD,
        correct_option_id: qCorrect,
        explanation: qExplanation,
      });

      if (!res.success || !res.question) {
        notify('error', res.error || 'Không thể thêm câu hỏi.');
        return;
      }

      setExamQuestions((prev) => [...prev, res.question!]);
      setAssessments((prev) =>
        prev.map((a) =>
          a.id === selectedAssessment.id
            ? { ...a, total_questions: a.total_questions + 1 }
            : a
        )
      );
      setSelectedAssessment((prev) =>
        prev ? { ...prev, total_questions: prev.total_questions + 1 } : null
      );

      setQPrompt('');
      setQContext('');
      setQAudioUrl('');
      setQOptA('');
      setQOptB('');
      setQOptC('');
      setQOptD('');
      setQExplanation('');
      notify('success', `Đã thêm câu hỏi #${res.question.position} vào đề "${selectedAssessment.title}".`);
    });
  };

  const handleDeleteQuestion = (question: AdminQuestionItem) => {
    if (!selectedAssessment) return;
    if (!window.confirm(`Xóa câu hỏi #${question.position}?`)) return;
    startTransition(async () => {
      const res = await deleteAssessmentQuestionAction(question.id, selectedAssessment.id);
      if (!res.success) {
        notify('error', res.error || 'Không thể xóa câu hỏi.');
        return;
      }
      setExamQuestions((prev) => prev.filter((q) => q.id !== question.id));
      const newCount = res.totalQuestions ?? Math.max(0, selectedAssessment.total_questions - 1);
      setAssessments((prev) =>
        prev.map((a) => (a.id === selectedAssessment.id ? { ...a, total_questions: newCount } : a))
      );
      setSelectedAssessment((prev) => (prev ? { ...prev, total_questions: newCount } : null));
      notify('success', `Đã xóa câu hỏi #${question.position}.`);
    });
  };

  /* ========================================================================
     HANDLERS: LEARNERS / USERS
     ======================================================================== */
  const handleCreateLearner = (e: React.FormEvent) => {
    e.preventDefault();
    startTransition(async () => {
      const res = await createLearnerAccountAction({
        email: newUserEmail,
        password: newUserPassword,
        display_name: newUserName,
        estimated_level: newUserLevel,
        role: newUserRole,
      });

      if (!res.success || !res.learner) {
        notify('error', res.error || 'Không thể tạo tài khoản.');
        return;
      }

      setLearners((prev) => [res.learner!, ...prev]);
      setNewUserEmail('');
      setNewUserPassword('');
      setNewUserName('');
      setNewUserLevel('a1');
      setNewUserRole('learner');
      notify('success', `Đã tạo tài khoản ${res.learner.email} (${res.learner.role}).`);
    });
  };

  const openEditLearner = (learner: AdminLearnerItem) => {
    setEditingLearner(learner);
    setEditName(learner.display_name || '');
    setEditLevel((learner.estimated_level as CefrLevel) || 'a1');
    setEditRole(learner.role);
    setEditPassword('');
  };

  const handleSaveLearnerEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingLearner) return;
    startTransition(async () => {
      const res = await updateLearnerAccountAction({
        id: editingLearner.id,
        display_name: editName,
        estimated_level: editLevel,
        role: editRole,
        new_password: editPassword,
      });

      if (!res.success) {
        notify('error', res.error || 'Không thể cập nhật tài khoản.');
        return;
      }

      setLearners((prev) =>
        prev.map((l) =>
          l.id === editingLearner.id
            ? { ...l, display_name: editName, estimated_level: editLevel, role: editRole }
            : l
        )
      );
      setEditingLearner(null);
      notify('success', `Đã cập nhật tài khoản ${editingLearner.email}.`);
    });
  };

  const handleDeleteLearner = (learner: AdminLearnerItem) => {
    if (!window.confirm(`Xóa vĩnh viễn tài khoản "${learner.email}" và toàn bộ dữ liệu học tập của họ?`)) {
      return;
    }
    startTransition(async () => {
      const res = await deleteLearnerAccountAction(learner.id);
      if (!res.success) {
        notify('error', res.error || 'Không thể xóa tài khoản.');
        return;
      }
      setLearners((prev) => prev.filter((l) => l.id !== learner.id));
      notify('success', `Đã xóa tài khoản ${learner.email}.`);
    });
  };

  const q = searchQuery.trim().toLowerCase();
  const filteredVocab = vocabItems.filter(
    (v) =>
      !q ||
      v.word.toLowerCase().includes(q) ||
      v.meaning_vi.toLowerCase().includes(q) ||
      v.topic.toLowerCase().includes(q)
  );
  const filteredLearners = learners.filter(
    (l) =>
      !q ||
      l.email.toLowerCase().includes(q) ||
      (l.display_name || '').toLowerCase().includes(q) ||
      (l.estimated_level || '').toLowerCase().includes(q) ||
      l.role.toLowerCase().includes(q)
  );

  return (
    <div className="space-y-7">
      {/* Header */}
      <section className="space-y-1">
        <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#2563EB]">
          <ShieldCheck className="h-4 w-4" />
          <span>Khu vực Quản trị Hệ thống</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900">
          Quản trị Nội dung, Đề thi &amp; Học viên
        </h1>
        <p className="text-sm text-slate-600">
          Quản lý toàn diện kho từ vựng giáo trình, tạo mới đề thi/câu hỏi TOEIC và phân quyền tài khoản học viên.
        </p>
      </section>

      {/* Feedback Banner */}
      {feedback && (
        <div
          className={`p-3.5 rounded-xl border text-sm flex items-center gap-2.5 ${
            feedback.type === 'success'
              ? 'bg-[#ECFDF5] border-emerald-200 text-[#059669]'
              : 'bg-red-50 border-red-200 text-red-700'
          }`}
        >
          {feedback.type === 'success' ? (
            <CheckCircle2 className="h-4 w-4 shrink-0" />
          ) : (
            <AlertCircle className="h-4 w-4 shrink-0" />
          )}
          <span className="font-medium">{feedback.text}</span>
        </div>
      )}

      {/* KPI Grid */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-5 flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold text-slate-500">Kho từ vựng giáo trình</p>
              <p className="text-2xl font-extrabold text-slate-900 mt-1">{vocabItems.length}</p>
            </div>
            <div className="h-10 w-10 rounded-xl bg-blue-50 text-[#2563EB] flex items-center justify-center">
              <BookMarked className="h-5 w-5" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-5 flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold text-slate-500">Tổng tài khoản</p>
              <p className="text-2xl font-extrabold text-slate-900 mt-1">{learners.length}</p>
            </div>
            <div className="h-10 w-10 rounded-xl bg-[#ECFDF5] text-[#059669] flex items-center justify-center">
              <Users className="h-5 w-5" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-5 flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold text-slate-500">Bộ đề thi &amp; Đánh giá</p>
              <p className="text-2xl font-extrabold text-slate-900 mt-1">{assessments.length}</p>
            </div>
            <div className="h-10 w-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
              <Award className="h-5 w-5" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-5 flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold text-slate-500">Tổng lượt làm bài</p>
              <p className="text-2xl font-extrabold text-slate-900 mt-1">{initialData.stats.totalAttempts}</p>
            </div>
            <div className="h-10 w-10 rounded-xl bg-[#FFF7ED] text-[#EA580C] flex items-center justify-center">
              <FileText className="h-5 w-5" />
            </div>
          </CardContent>
        </Card>
      </section>

      {/* Tabs */}
      <div className="inline-flex flex-wrap items-center p-1 rounded-xl bg-slate-100 border border-slate-200/90">
        <button
          type="button"
          onClick={() => {
            setActiveTab('vocabulary');
            setSearchQuery('');
          }}
          className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all ${
            activeTab === 'vocabulary'
              ? 'bg-white text-[#2563EB] shadow-sm'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          Từ vựng ({vocabItems.length})
        </button>
        <button
          type="button"
          onClick={() => {
            setActiveTab('assessments');
            setSearchQuery('');
          }}
          className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all ${
            activeTab === 'assessments'
              ? 'bg-white text-[#2563EB] shadow-sm'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          Đề thi &amp; Câu hỏi ({assessments.length})
        </button>
        <button
          type="button"
          onClick={() => {
            setActiveTab('learners');
            setSearchQuery('');
          }}
          className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all ${
            activeTab === 'learners'
              ? 'bg-white text-[#2563EB] shadow-sm'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          Học viên &amp; Phân quyền ({learners.length})
        </button>
      </div>

      {/* =====================================================================
          TAB 1: VOCABULARY MANAGEMENT
          ===================================================================== */}
      {activeTab === 'vocabulary' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <Card className="lg:col-span-5">
            <CardHeader>
              <CardTitle className="text-base">Thêm từ vựng giáo trình mới</CardTitle>
              <CardDescription>
                Đồng bộ trực tiếp vào tab Từ vựng giáo trình cho toàn bộ học viên.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleAddVocab} className="space-y-3.5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-700">Từ tiếng Anh *</label>
                    <Input
                      value={word}
                      onChange={(e) => setWord(e.target.value)}
                      placeholder="VD: collaborate"
                      required
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-700">Phiên âm IPA</label>
                    <Input
                      value={ipa}
                      onChange={(e) => setIpa(e.target.value)}
                      placeholder="VD: /kəˈlæb.ə.reɪt/"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-700">Nghĩa tiếng Việt *</label>
                  <Input
                    value={meaningVi}
                    onChange={(e) => setMeaningVi(e.target.value)}
                    placeholder="VD: hợp tác, cộng tác"
                    required
                  />
                </div>

                <div className="grid grid-cols-3 gap-2.5">
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-700">Từ loại</label>
                    <select
                      value={partOfSpeech}
                      onChange={(e) => setPartOfSpeech(e.target.value)}
                      className="flex h-10 w-full rounded-xl border border-slate-300 bg-white px-2.5 text-sm text-slate-900"
                    >
                      <option value="noun">noun</option>
                      <option value="verb">verb</option>
                      <option value="adjective">adjective</option>
                      <option value="adverb">adverb</option>
                      <option value="phrase">phrase</option>
                    </select>
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-700">Trình độ</label>
                    <select
                      value={vocabLevel}
                      onChange={(e) => setVocabLevel(e.target.value as CefrLevel)}
                      className="flex h-10 w-full rounded-xl border border-slate-300 bg-white px-2.5 text-sm text-slate-900"
                    >
                      <option value="pre_a1">Pre-A1</option>
                      <option value="a1">A1</option>
                      <option value="a2">A2</option>
                      <option value="b1">B1</option>
                      <option value="b2">B2</option>
                      <option value="c1">C1</option>
                    </select>
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-700">Chủ đề</label>
                    <select
                      value={topic}
                      onChange={(e) => setTopic(e.target.value)}
                      className="flex h-10 w-full rounded-xl border border-slate-300 bg-white px-2.5 text-sm text-slate-900"
                    >
                      <option value="daily">Daily</option>
                      <option value="office">Office / TOEIC</option>
                      <option value="travel">Travel</option>
                      <option value="general">General</option>
                    </select>
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-700">Câu ví dụ ngữ cảnh *</label>
                  <Input
                    value={example}
                    onChange={(e) => setExample(e.target.value)}
                    placeholder="VD: Our team will collaborate with designers next week."
                    required
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-700">Ghi chú mẹo nhớ</label>
                  <Input
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    placeholder="VD: Thường đi với giới từ 'with'"
                  />
                </div>

                <Button type="submit" isLoading={isPending} className="w-full">
                  <Plus className="h-4 w-4" />
                  <span>Thêm vào kho từ vựng</span>
                </Button>
              </form>
            </CardContent>
          </Card>

          <Card className="lg:col-span-7">
            <CardHeader className="pb-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <CardTitle className="text-base">Danh sách từ vựng trong Database</CardTitle>
                  <CardDescription>Hiển thị {filteredVocab.length} từ vựng</CardDescription>
                </div>
                <div className="relative w-full sm:w-56">
                  <Search className="h-4 w-4 text-slate-400 absolute left-3 top-2.5" />
                  <Input
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Tìm từ hoặc nghĩa..."
                    className="pl-9 h-9 text-xs"
                  />
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-2.5 max-h-[560px] overflow-y-auto">
              {filteredVocab.length === 0 ? (
                <p className="text-sm text-slate-500 text-center py-8">
                  Chưa có từ vựng nào khớp bộ lọc. Hãy thêm từ mới ở cột bên trái.
                </p>
              ) : (
                filteredVocab.map((item) => (
                  <div
                    key={item.id}
                    className="p-3.5 rounded-xl border border-slate-200/90 bg-slate-50/50 flex items-start justify-between gap-3"
                  >
                    <div className="space-y-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-bold text-slate-900">{item.word}</span>
                        {item.ipa && (
                          <span className="text-xs font-mono text-slate-500">{item.ipa}</span>
                        )}
                        <Badge variant="default" className="text-[10px]">
                          {item.level.toUpperCase()}
                        </Badge>
                        <Badge variant="secondary" className="text-[10px]">
                          {item.part_of_speech}
                        </Badge>
                        <Badge variant="outline" className="text-[10px]">
                          {item.topic}
                        </Badge>
                      </div>
                      <p className="text-sm font-medium text-[#059669]">{item.meaning_vi}</p>
                      {item.example && (
                        <p className="text-xs text-slate-600 italic">&ldquo;{item.example}&rdquo;</p>
                      )}
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        onClick={() => speakWord(item.word)}
                        title="Nghe phát âm"
                      >
                        <Volume2 className="h-4 w-4 text-[#2563EB]" />
                      </Button>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        disabled={isPending}
                        onClick={() => handleDeleteVocab(item)}
                        title="Xóa từ vựng"
                      >
                        <Trash2 className="h-4 w-4 text-red-600" />
                      </Button>
                    </div>
                  </div>
                ))
              )}
            </CardContent>
          </Card>
        </div>
      )}

      {/* =====================================================================
          TAB 2: ASSESSMENTS & QUESTION BANK MANAGEMENT
          ===================================================================== */}
      {activeTab === 'assessments' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Create Exam Form */}
            <Card className="lg:col-span-5">
              <CardHeader>
                <CardTitle className="text-base">Tạo bộ đề thi mới</CardTitle>
                <CardDescription>
                  Tạo đề thi TOEIC, Mini Test hoặc bài kiểm tra kỹ năng mới.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleCreateExam} className="space-y-3.5">
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-700">Tên đề thi *</label>
                    <Input
                      value={examTitle}
                      onChange={(e) => {
                        setExamTitle(e.target.value);
                        setExamSlug(slugify(e.target.value));
                      }}
                      placeholder="VD: TOEIC Mini Test 02 (Part 5 & 6)"
                      required
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-700">Slug URL *</label>
                    <Input
                      value={examSlug}
                      onChange={(e) => setExamSlug(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ''))}
                      placeholder="toeic-mini-test-02"
                      required
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-slate-700">Loại đề</label>
                      <select
                        value={examType}
                        onChange={(e) => setExamType(e.target.value as typeof examType)}
                        className="flex h-10 w-full rounded-xl border border-slate-300 bg-white px-2.5 text-sm text-slate-900"
                      >
                        <option value="toeic">TOEIC</option>
                        <option value="placement">Placement CEFR</option>
                        <option value="skill">Skill Practice</option>
                        <option value="lesson">Lesson Quiz</option>
                      </select>
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-slate-700">Thời lượng (phút)</label>
                      <Input
                        type="number"
                        min={1}
                        max={240}
                        value={examMinutes}
                        onChange={(e) => setExamMinutes(e.target.value)}
                        required
                      />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-700">Mô tả ngắn</label>
                    <Input
                      value={examDesc}
                      onChange={(e) => setExamDesc(e.target.value)}
                      placeholder="VD: Tập trung luyện ngữ pháp & từ vựng công sở"
                    />
                  </div>

                  <label className="flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={examPublished}
                      onChange={(e) => setExamPublished(e.target.checked)}
                      className="rounded border-slate-300 text-[#2563EB]"
                    />
                    <span>Xuất bản ngay sau khi tạo</span>
                  </label>

                  <Button type="submit" isLoading={isPending} className="w-full">
                    <Plus className="h-4 w-4" />
                    <span>Tạo đề thi mới</span>
                  </Button>
                </form>
              </CardContent>
            </Card>

            {/* Assessments List */}
            <Card className="lg:col-span-7">
              <CardHeader>
                <CardTitle className="text-base">Danh sách Bộ đề ({assessments.length})</CardTitle>
                <CardDescription>
                  Chọn &ldquo;Câu hỏi&rdquo; để thêm/xóa câu hỏi và đáp án cho từng đề thi.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-2.5 max-h-[520px] overflow-y-auto">
                {assessments.map((a) => {
                  const isSelected = selectedAssessment?.id === a.id;
                  return (
                    <div
                      key={a.id}
                      className={`p-4 rounded-xl border transition-colors flex flex-col gap-3 ${
                        isSelected
                          ? 'border-[#2563EB] bg-blue-50/40'
                          : 'border-slate-200/90 bg-slate-50/50'
                      }`}
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                        <div className="space-y-1 min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-bold text-sm text-slate-900">{a.title}</span>
                            <Badge variant={a.is_published ? 'success' : 'secondary'}>
                              {a.is_published ? 'Xuất bản' : 'Đang ẩn'}
                            </Badge>
                          </div>
                          <p className="text-xs text-slate-500 font-mono">
                            {a.slug} · {a.assessment_type.toUpperCase()} · {a.total_questions} câu ·{' '}
                            {a.time_limit_seconds ? `${Math.round(a.time_limit_seconds / 60)} phút` : 'Không giới hạn'}
                          </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                          <Button
                            type="button"
                            variant={isSelected ? 'default' : 'outline'}
                            size="sm"
                            onClick={() => handleOpenQuestions(a)}
                          >
                            <ListChecks className="h-3.5 w-3.5" />
                            <span>Câu hỏi ({a.total_questions})</span>
                          </Button>
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            disabled={isPending}
                            onClick={() => handleTogglePublish(a)}
                            title={a.is_published ? 'Ẩn đề' : 'Xuất bản'}
                          >
                            {a.is_published ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                          </Button>
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            disabled={isPending}
                            onClick={() => handleDeleteExam(a)}
                            title="Xóa đề thi"
                          >
                            <Trash2 className="h-4 w-4 text-red-600" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </CardContent>
            </Card>
          </div>

          {/* Question Bank Panel for Selected Exam */}
          {selectedAssessment && (
            <Card className="border-blue-200">
              <CardHeader className="pb-4 border-b border-slate-100">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <CardTitle className="text-base">
                      Quản lý Câu hỏi: {selectedAssessment.title}
                    </CardTitle>
                    <CardDescription>
                      Hiện có {examQuestions.length} câu hỏi trong đề này (đáp án mật lưu an toàn trong bảng assessment_question_answers).
                    </CardDescription>
                  </div>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      setSelectedAssessment(null);
                      setExamQuestions([]);
                    }}
                  >
                    <X className="h-4 w-4" />
                    <span>Đóng</span>
                  </Button>
                </div>
              </CardHeader>

              <CardContent className="pt-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                {/* Add Question Form */}
                <form onSubmit={handleAddQuestion} className="lg:col-span-5 space-y-3">
                  <h4 className="text-sm font-bold text-slate-900">Thêm câu hỏi mới</h4>

                  <div className="grid grid-cols-3 gap-2">
                    <div className="space-y-1">
                      <label className="text-[11px] font-semibold text-slate-600">Kỹ năng</label>
                      <select
                        value={qSkill}
                        onChange={(e) => setQSkill(e.target.value as typeof qSkill)}
                        className="flex h-9 w-full rounded-lg border border-slate-300 bg-white px-2 text-xs text-slate-900"
                      >
                        <option value="reading">Reading</option>
                        <option value="listening">Listening</option>
                        <option value="grammar">Grammar</option>
                        <option value="vocabulary">Vocabulary</option>
                      </select>
                    </div>
                    <div className="space-y-1">
                      <label className="text-[11px] font-semibold text-slate-600">Part / Nhóm</label>
                      <select
                        value={qCategory}
                        onChange={(e) => setQCategory(e.target.value)}
                        className="flex h-9 w-full rounded-lg border border-slate-300 bg-white px-2 text-xs text-slate-900"
                      >
                        <option value="toeic_part_1">Part 1</option>
                        <option value="toeic_part_2">Part 2</option>
                        <option value="toeic_part_3">Part 3</option>
                        <option value="toeic_part_4">Part 4</option>
                        <option value="toeic_part_5">Part 5</option>
                        <option value="toeic_part_6">Part 6</option>
                        <option value="toeic_part_7">Part 7</option>
                        <option value="general">General</option>
                      </select>
                    </div>
                    <div className="space-y-1">
                      <label className="text-[11px] font-semibold text-slate-600">CEFR</label>
                      <select
                        value={qLevel}
                        onChange={(e) => setQLevel(e.target.value as CefrLevel)}
                        className="flex h-9 w-full rounded-lg border border-slate-300 bg-white px-2 text-xs text-slate-900"
                      >
                        <option value="a1">A1</option>
                        <option value="a2">A2</option>
                        <option value="b1">B1</option>
                        <option value="b2">B2</option>
                        <option value="c1">C1</option>
                      </select>
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[11px] font-semibold text-slate-600">Nội dung câu hỏi *</label>
                    <Input
                      value={qPrompt}
                      onChange={(e) => setQPrompt(e.target.value)}
                      placeholder="VD: The board will _____ the annual budget tomorrow."
                      required
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[11px] font-semibold text-slate-600">
                      Đoạn văn / URL ảnh (tùy chọn)
                    </label>
                    <Input
                      value={qContext}
                      onChange={(e) => setQContext(e.target.value)}
                      placeholder="Đoạn đọc hiểu hoặc /images/toeic/..."
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[11px] font-semibold text-slate-600">
                      URL Audio (tùy chọn cho Listening)
                    </label>
                    <Input
                      value={qAudioUrl}
                      onChange={(e) => setQAudioUrl(e.target.value)}
                      placeholder="/audio/toeic/real_exam/..."
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <Input value={qOptA} onChange={(e) => setQOptA(e.target.value)} placeholder="Đáp án A *" required />
                    <Input value={qOptB} onChange={(e) => setQOptB(e.target.value)} placeholder="Đáp án B *" required />
                    <Input value={qOptC} onChange={(e) => setQOptC(e.target.value)} placeholder="Đáp án C *" required />
                    <Input value={qOptD} onChange={(e) => setQOptD(e.target.value)} placeholder="Đáp án D (trống nếu Part 2)" />
                  </div>

                  <div className="grid grid-cols-3 gap-2 items-end">
                    <div className="space-y-1">
                      <label className="text-[11px] font-semibold text-slate-600">Đáp án đúng *</label>
                      <select
                        value={qCorrect}
                        onChange={(e) => setQCorrect(e.target.value as 'A' | 'B' | 'C' | 'D')}
                        className="flex h-10 w-full rounded-xl border border-slate-300 bg-white px-2.5 text-sm font-bold text-[#059669]"
                      >
                        <option value="A">A</option>
                        <option value="B">B</option>
                        <option value="C">C</option>
                        <option value="D">D</option>
                      </select>
                    </div>
                    <div className="col-span-2 space-y-1">
                      <label className="text-[11px] font-semibold text-slate-600">Giải thích đáp án *</label>
                      <Input
                        value={qExplanation}
                        onChange={(e) => setQExplanation(e.target.value)}
                        placeholder="Giải thích ngữ pháp / từ vựng..."
                        required
                      />
                    </div>
                  </div>

                  <Button type="submit" isLoading={isPending} className="w-full">
                    <Plus className="h-4 w-4" />
                    <span>Thêm câu hỏi vào đề</span>
                  </Button>
                </form>

                {/* Questions List */}
                <div className="lg:col-span-7 space-y-2.5 max-h-[540px] overflow-y-auto">
                  {loadingQuestions ? (
                    <div className="flex items-center justify-center py-12 text-slate-500 gap-2 text-sm">
                      <Loader2 className="h-4 w-4 animate-spin" />
                      <span>Đang tải câu hỏi...</span>
                    </div>
                  ) : examQuestions.length === 0 ? (
                    <p className="text-sm text-slate-500 text-center py-10 border border-dashed border-slate-200 rounded-xl">
                      Đề thi này chưa có câu hỏi nào. Hãy thêm câu hỏi đầu tiên ở cột bên trái.
                    </p>
                  ) : (
                    examQuestions.map((question) => (
                      <div
                        key={question.id}
                        className="p-3.5 rounded-xl border border-slate-200/90 bg-slate-50/50 space-y-2"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <Badge variant="default" className="text-[10px]">
                              Câu #{question.position}
                            </Badge>
                            <Badge variant="secondary" className="text-[10px]">
                              {question.category}
                            </Badge>
                            <Badge variant="success" className="text-[10px]">
                              Đáp án: {question.correct_option_id}
                            </Badge>
                          </div>
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            disabled={isPending}
                            onClick={() => handleDeleteQuestion(question)}
                            title="Xóa câu hỏi"
                          >
                            <Trash2 className="h-3.5 w-3.5 text-red-600" />
                          </Button>
                        </div>

                        <p className="text-sm font-semibold text-slate-900">{question.prompt}</p>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-1 text-xs text-slate-600">
                          {question.options.map((opt) => (
                            <div
                              key={opt.id}
                              className={
                                opt.id === question.correct_option_id
                                  ? 'font-semibold text-[#059669]'
                                  : ''
                              }
                            >
                              ({opt.id}) {opt.text}
                            </div>
                          ))}
                        </div>
                        {question.explanation && (
                          <p className="text-[11px] text-slate-500 border-t border-slate-200/70 pt-1.5">
                            Giải thích: {question.explanation}
                          </p>
                        )}
                      </div>
                    ))
                  )}
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      )}

      {/* =====================================================================
          TAB 3: LEARNERS & ROLE MANAGEMENT
          ===================================================================== */}
      {activeTab === 'learners' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Create New User Form */}
          <Card className="lg:col-span-4">
            <CardHeader>
              <CardTitle className="text-base">Tạo tài khoản mới</CardTitle>
              <CardDescription>
                Tạo học viên hoặc cộng tác viên quản trị (tự xác thực email).
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleCreateLearner} className="space-y-3.5">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-700">Tên hiển thị *</label>
                  <Input
                    value={newUserName}
                    onChange={(e) => setNewUserName(e.target.value)}
                    placeholder="VD: Nguyễn Minh Anh"
                    required
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-700">Email *</label>
                  <Input
                    type="email"
                    value={newUserEmail}
                    onChange={(e) => setNewUserEmail(e.target.value)}
                    placeholder="student@engrise.dev"
                    required
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-700">Mật khẩu (≥ 6 ký tự) *</label>
                  <Input
                    type="password"
                    value={newUserPassword}
                    onChange={(e) => setNewUserPassword(e.target.value)}
                    placeholder="••••••••"
                    minLength={6}
                    required
                  />
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-700">Trình độ CEFR</label>
                    <select
                      value={newUserLevel}
                      onChange={(e) => setNewUserLevel(e.target.value as CefrLevel)}
                      className="flex h-10 w-full rounded-xl border border-slate-300 bg-white px-2.5 text-sm text-slate-900"
                    >
                      <option value="pre_a1">Pre-A1</option>
                      <option value="a1">A1</option>
                      <option value="a2">A2</option>
                      <option value="b1">B1</option>
                      <option value="b2">B2</option>
                      <option value="c1">C1</option>
                    </select>
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-700">Vai trò</label>
                    <select
                      value={newUserRole}
                      onChange={(e) => setNewUserRole(e.target.value as 'learner' | 'admin')}
                      className="flex h-10 w-full rounded-xl border border-slate-300 bg-white px-2.5 text-sm text-slate-900"
                    >
                      <option value="learner">Học viên</option>
                      <option value="admin">Admin</option>
                    </select>
                  </div>
                </div>

                <Button type="submit" isLoading={isPending} className="w-full">
                  <UserPlus className="h-4 w-4" />
                  <span>Tạo tài khoản</span>
                </Button>
              </form>
            </CardContent>
          </Card>

          {/* Learners Table */}
          <Card className="lg:col-span-8">
            <CardHeader className="pb-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <CardTitle className="text-base">Danh sách Học viên &amp; Quản trị viên</CardTitle>
                  <CardDescription>Tổng cộng {filteredLearners.length} tài khoản</CardDescription>
                </div>
                <div className="relative w-full sm:w-56">
                  <Search className="h-4 w-4 text-slate-400 absolute left-3 top-2.5" />
                  <Input
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Tìm email, tên, quyền..."
                    className="pl-9 h-9 text-xs"
                  />
                </div>
              </div>
            </CardHeader>
            <CardContent className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-slate-200 text-xs text-slate-500 uppercase">
                  <tr>
                    <th className="py-2.5 pr-4 font-semibold">Học viên</th>
                    <th className="py-2.5 pr-3 font-semibold">Vai trò</th>
                    <th className="py-2.5 pr-3 font-semibold">CEFR</th>
                    <th className="py-2.5 pr-3 font-semibold">Ngày tạo</th>
                    <th className="py-2.5 text-right font-semibold">Thao tác</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredLearners.map((learner) => {
                    const isSelf = learner.id === currentAdminId;
                    return (
                      <tr key={learner.id}>
                        <td className="py-3 pr-4">
                          <div className="font-semibold text-slate-900">
                            {learner.display_name || 'Chưa đặt tên'}
                          </div>
                          <div className="text-xs text-slate-500">{learner.email}</div>
                        </td>
                        <td className="py-3 pr-3">
                          <Badge variant={learner.role === 'admin' ? 'info' : 'secondary'}>
                            {learner.role === 'admin' ? 'Admin' : 'Học viên'}
                          </Badge>
                        </td>
                        <td className="py-3 pr-3">
                          <Badge variant="default">
                            {(learner.estimated_level || 'A1').toUpperCase()}
                          </Badge>
                        </td>
                        <td className="py-3 pr-3 text-xs text-slate-500 whitespace-nowrap">
                          {new Date(learner.created_at).toLocaleDateString('vi-VN')}
                        </td>
                        <td className="py-3 text-right whitespace-nowrap">
                          <div className="inline-flex items-center gap-1">
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon"
                              onClick={() => openEditLearner(learner)}
                              title="Sửa thông tin / phân quyền / đổi mật khẩu"
                            >
                              <Pencil className="h-3.5 w-3.5 text-slate-600" />
                            </Button>
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon"
                              disabled={isPending || isSelf}
                              onClick={() => handleDeleteLearner(learner)}
                              title={isSelf ? 'Không thể tự xóa tài khoản đang đăng nhập' : 'Xóa tài khoản'}
                            >
                              <Trash2 className="h-3.5 w-3.5 text-red-600" />
                            </Button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </CardContent>
          </Card>
        </div>
      )}

      {/* =====================================================================
          EDIT LEARNER MODAL
          ===================================================================== */}
      {editingLearner && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-[2px] p-4">
          <Card className="w-full max-w-md shadow-xl">
            <CardHeader className="pb-3 flex flex-row items-center justify-between">
              <div>
                <CardTitle className="text-base">Chỉnh sửa tài khoản</CardTitle>
                <CardDescription className="text-xs">{editingLearner.email}</CardDescription>
              </div>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={() => setEditingLearner(null)}
              >
                <X className="h-4 w-4" />
              </Button>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSaveLearnerEdit} className="space-y-3.5">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-700">Tên hiển thị *</label>
                  <Input
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    required
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-700">Trình độ CEFR</label>
                    <select
                      value={editLevel}
                      onChange={(e) => setEditLevel(e.target.value as CefrLevel)}
                      className="flex h-10 w-full rounded-xl border border-slate-300 bg-white px-2.5 text-sm text-slate-900"
                    >
                      <option value="pre_a1">Pre-A1</option>
                      <option value="a1">A1</option>
                      <option value="a2">A2</option>
                      <option value="b1">B1</option>
                      <option value="b2">B2</option>
                      <option value="c1">C1</option>
                      <option value="c2">C2</option>
                    </select>
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-700">Vai trò</label>
                    <select
                      value={editRole}
                      onChange={(e) => setEditRole(e.target.value as 'learner' | 'admin')}
                      className="flex h-10 w-full rounded-xl border border-slate-300 bg-white px-2.5 text-sm text-slate-900"
                    >
                      <option value="learner">Học viên</option>
                      <option value="admin">Admin</option>
                    </select>
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-700">
                    Đặt lại mật khẩu mới (để trống nếu giữ nguyên)
                  </label>
                  <Input
                    type="password"
                    value={editPassword}
                    onChange={(e) => setEditPassword(e.target.value)}
                    placeholder="Tối thiểu 6 ký tự"
                  />
                </div>

                <div className="flex items-center justify-end gap-2 pt-2">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setEditingLearner(null)}
                  >
                    Hủy
                  </Button>
                  <Button type="submit" isLoading={isPending}>
                    Lưu thay đổi
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
