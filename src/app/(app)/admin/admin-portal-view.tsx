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
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import type {
  AdminDashboardData,
  AdminVocabItem,
  AdminAssessmentItem,
} from '@/modules/admin/services';
import {
  createCuratedVocabularyAction,
  deleteCuratedVocabularyAction,
  toggleAssessmentPublishedAction,
} from '@/modules/admin/actions';

interface AdminPortalViewProps {
  initialData: AdminDashboardData;
}

export function AdminPortalView({ initialData }: AdminPortalViewProps) {
  const [activeTab, setActiveTab] = useState<'vocabulary' | 'assessments' | 'learners'>('vocabulary');
  const [vocabItems, setVocabItems] = useState<AdminVocabItem[]>(initialData.vocabularyItems);
  const [assessments, setAssessments] = useState<AdminAssessmentItem[]>(initialData.assessments);
  const [searchQuery, setSearchQuery] = useState('');
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [isPending, startTransition] = useTransition();

  // New vocabulary form state
  const [word, setWord] = useState('');
  const [meaningVi, setMeaningVi] = useState('');
  const [partOfSpeech, setPartOfSpeech] = useState('noun');
  const [ipa, setIpa] = useState('');
  const [level, setLevel] = useState<'pre_a1' | 'a1' | 'a2' | 'b1' | 'b2' | 'c1' | 'c2'>('a2');
  const [topic, setTopic] = useState('daily');
  const [example, setExample] = useState('');
  const [note, setNote] = useState('');

  const notify = (type: 'success' | 'error', text: string) => {
    setFeedback({ type, text });
    setTimeout(() => setFeedback(null), 4500);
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
      // Ignore speech synthesis errors
    }
  };

  const handleAddVocab = (e: React.FormEvent) => {
    e.preventDefault();
    startTransition(async () => {
      const res = await createCuratedVocabularyAction({
        word,
        meaning_vi: meaningVi,
        part_of_speech: partOfSpeech,
        ipa,
        level,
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
      notify(
        'success',
        `${nextState ? 'Đã xuất bản' : 'Đã ẩn'} đề "${assessment.title}".`
      );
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
  const filteredLearners = initialData.learners.filter(
    (l) =>
      !q ||
      (l.display_name || '').toLowerCase().includes(q) ||
      (l.estimated_level || '').toLowerCase().includes(q)
  );

  return (
    <div className="space-y-7">
      {/* Header */}
      <section className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#2563EB]">
            <ShieldCheck className="h-4 w-4" />
            <span>Khu vực Quản trị Hệ thống</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900">
            Quản lý Nội dung &amp; Từ vựng
          </h1>
          <p className="text-sm text-slate-600">
            Thêm từ vựng giáo trình mới đồng bộ trực tiếp tới toàn bộ học viên, quản lý đề thi TOEIC và theo dõi tài khoản.
          </p>
        </div>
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
              <p className="text-xs font-semibold text-slate-500">Tổng học viên</p>
              <p className="text-2xl font-extrabold text-slate-900 mt-1">{initialData.stats.totalUsers}</p>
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
      <div className="inline-flex items-center p-1 rounded-xl bg-slate-100 border border-slate-200/90">
        <button
          type="button"
          onClick={() => setActiveTab('vocabulary')}
          className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all ${
            activeTab === 'vocabulary'
              ? 'bg-white text-[#2563EB] shadow-sm'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          Quản lý Từ vựng ({vocabItems.length})
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('assessments')}
          className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all ${
            activeTab === 'assessments'
              ? 'bg-white text-[#2563EB] shadow-sm'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          Đề thi &amp; TOEIC ({assessments.length})
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('learners')}
          className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all ${
            activeTab === 'learners'
              ? 'bg-white text-[#2563EB] shadow-sm'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          Học viên ({initialData.learners.length})
        </button>
      </div>

      {/* =====================================================================
          TAB 1: VOCABULARY MANAGEMENT
          ===================================================================== */}
      {activeTab === 'vocabulary' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Add Word Form */}
          <Card className="lg:col-span-5">
            <CardHeader>
              <CardTitle className="text-base">Thêm từ vựng giáo trình mới</CardTitle>
              <CardDescription>
                Từ mới lưu vào bảng <code className="text-xs">vocabulary_items</code> và hiển thị ngay ở Sổ từ vựng.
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
                      value={level}
                      onChange={(e) => setLevel(e.target.value as typeof level)}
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
                  <label className="text-xs font-semibold text-slate-700">Ghi chú mẹo nhớ (tùy chọn)</label>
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

          {/* Vocabulary List */}
          <Card className="lg:col-span-7">
            <CardHeader className="pb-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <CardTitle className="text-base">Danh sách từ vựng trong Database</CardTitle>
                  <CardDescription>Hiển thị {filteredVocab.length} từ vựng</CardDescription>
                </div>
                <div className="relative w-full sm:w-56">
                  <Search className="h-4 w-4 text-slate-400 absolute left-3 top-3" />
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
                  Chưa có từ vựng nào trong bảng <code className="text-xs">vocabulary_items</code>. Hãy thêm từ đầu tiên ở cột bên trái.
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
          TAB 2: ASSESSMENTS & TOEIC EXAMS
          ===================================================================== */}
      {activeTab === 'assessments' && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Danh sách Đề thi TOEIC &amp; Đánh giá năng lực</CardTitle>
            <CardDescription>Bật hoặc ẩn đề thi hiển thị với học viên</CardDescription>
          </CardHeader>
          <CardContent className="space-y-2.5">
            {assessments.map((a) => (
              <div
                key={a.id}
                className="p-4 rounded-xl border border-slate-200/90 bg-slate-50/50 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="space-y-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-bold text-sm text-slate-900">{a.title}</span>
                    <Badge variant={a.is_published ? 'success' : 'secondary'}>
                      {a.is_published ? 'Đang xuất bản' : 'Đang ẩn'}
                    </Badge>
                  </div>
                  <p className="text-xs text-slate-500 font-mono">
                    slug: {a.slug} · {a.assessment_type} · {a.total_questions} câu hỏi
                  </p>
                </div>

                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={isPending}
                  onClick={() => handleTogglePublish(a)}
                  className="shrink-0"
                >
                  {a.is_published ? (
                    <>
                      <EyeOff className="h-3.5 w-3.5" />
                      <span>Ẩn đề</span>
                    </>
                  ) : (
                    <>
                      <Eye className="h-3.5 w-3.5" />
                      <span>Xuất bản</span>
                    </>
                  )}
                </Button>
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      {/* =====================================================================
          TAB 3: LEARNERS LIST
          ===================================================================== */}
      {activeTab === 'learners' && (
        <Card>
          <CardHeader className="pb-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <CardTitle className="text-base">Hồ sơ học viên hệ thống</CardTitle>
                <CardDescription>Tổng cộng {filteredLearners.length} tài khoản</CardDescription>
              </div>
              <div className="relative w-full sm:w-56">
                <Search className="h-4 w-4 text-slate-400 absolute left-3 top-3" />
                <Input
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Tìm tên hoặc trình độ..."
                  className="pl-9 h-9 text-xs"
                />
              </div>
            </div>
          </CardHeader>
          <CardContent className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 text-xs text-slate-500 uppercase">
                <tr>
                  <th className="py-2.5 pr-4 font-semibold">Tên hiển thị</th>
                  <th className="py-2.5 pr-4 font-semibold">Trình độ CEFR</th>
                  <th className="py-2.5 pr-4 font-semibold">Onboarding</th>
                  <th className="py-2.5 font-semibold">Ngày tham gia</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredLearners.map((learner) => (
                  <tr key={learner.id}>
                    <td className="py-3 pr-4 font-semibold text-slate-900">
                      {learner.display_name || 'Chưa đặt tên'}
                    </td>
                    <td className="py-3 pr-4">
                      <Badge variant="default">
                        {(learner.estimated_level || 'A1').toUpperCase()}
                      </Badge>
                    </td>
                    <td className="py-3 pr-4">
                      <Badge variant={learner.onboarding_completed_at ? 'success' : 'warning'}>
                        {learner.onboarding_completed_at ? 'Hoàn tất' : 'Chưa xong'}
                      </Badge>
                    </td>
                    <td className="py-3 text-xs text-slate-500">
                      {new Date(learner.created_at).toLocaleDateString('vi-VN')}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
