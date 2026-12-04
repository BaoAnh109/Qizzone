import { useState, useMemo, useEffect } from "react";
import { useParams, useNavigate, useSearchParams } from "react-router-dom";
import {
  ArrowLeft,
  Download,
  Search,
  CheckCircle2,
  XCircle,
  TrendingUp,
  Award,
  BookOpen,
  Filter,
  Eye,
  AlertCircle,
} from "lucide-react";
import { useQuizStore } from "@/store/quizStore";
import { useExamSessionStore } from "@/store/examSessionStore";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Card, CardContent } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Modal } from "@/components/ui/Modal";
import { MathRenderer } from "@/components/common/MathRenderer";
import {
  exportQuestionAnalyticsToCsv,
  exportResultsToCsv,
} from "@/utils/exportHelper";
import { calculateQuestionAnalytics } from "@/utils/questionAnalytics";
import { getResultTabSwitchCount } from "@/utils/antiCheatTracker";
import { useToast } from "@/hooks/useToast";
import type { ExamResult } from "@/types/exam";
import type { TeacherQuizTrackingResult } from "@qizzone/domain";
import { classroomService } from "@/services/classroomService";

export function QuizResultsView() {
  const { quizId } = useParams();
  const [searchParams] = useSearchParams();
  const classroomId = searchParams.get("classroomId");
  const navigate = useNavigate();
  const getQuizById = useQuizStore((state) => state.getQuizById);
  const allResults = useExamSessionStore((state) => state.results);
  const toast = useToast();

  const quiz = quizId ? getQuizById(quizId) : undefined;

  const rawResults = useMemo(() => {
    if (!quizId) return [];
    return allResults.filter((r) => {
      if (r.quizId !== quizId) return false;
      if (classroomId && r.classroomId !== classroomId) return false;
      return true;
    });
  }, [allResults, classroomId, quizId]);

  const questionAnalytics = useMemo(
    () => (quiz ? calculateQuestionAnalytics(quiz.questions, rawResults) : []),
    [quiz, rawResults],
  );

  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState<"all" | "passed" | "failed">("all");
  const [sortBy, setSortBy] = useState<"score_desc" | "score_asc" | "time_desc">("score_desc");

  // Selected student result for detail modal view
  const [selectedResult, setSelectedResult] = useState<ExamResult | null>(null);
  const [tracking, setTracking] = useState<TeacherQuizTrackingResult | null>(null);
  const [trackingError, setTrackingError] = useState("");
  const [isTrackingLoading, setIsTrackingLoading] = useState(true);

  useEffect(() => {
    if (!quizId) return undefined;
    let cancelled = false;
    classroomService.listTeacherQuizTracking(quizId, classroomId)
      .then((result) => {
        if (!cancelled) {
          setTracking(result);
          setTrackingError("");
        }
      })
      .catch((error: unknown) => {
        if (!cancelled) setTrackingError(error instanceof Error ? error.message : "Không thể tải tiến độ lớp học.");
      })
      .finally(() => {
        if (!cancelled) setIsTrackingLoading(false);
      });
    return () => { cancelled = true; };
  }, [quizId, classroomId]);

  // Filter & Sort Results
  const filteredResults = useMemo(() => {
    return rawResults
      .filter((r) => {
        const matchesSearch =
          r.studentName.toLowerCase().includes(searchTerm.toLowerCase()) ||
          (r.studentClass || "").toLowerCase().includes(searchTerm.toLowerCase());

        const matchesStatus =
          filterStatus === "all"
            ? true
            : filterStatus === "passed"
            ? r.isPassed === true
            : r.isPassed === false;

        return matchesSearch && matchesStatus;
      })
      .sort((a, b) => {
        if (sortBy === "score_desc") return (b.score ?? -1) - (a.score ?? -1);
        if (sortBy === "score_asc") {
          return (a.score ?? Number.POSITIVE_INFINITY) - (b.score ?? Number.POSITIVE_INFINITY);
        }
        if (sortBy === "time_desc") {
          return new Date(b.submittedAt).getTime() - new Date(a.submittedAt).getTime();
        }
        return 0;
      });
  }, [rawResults, searchTerm, filterStatus, sortBy]);

  // Analytics Stats
  const totalSubmissions = rawResults.length;
  const scoredResults = rawResults.filter(
    (r): r is ExamResult & { score: number } => r.score !== null
  );
  const averageScore =
    scoredResults.length > 0
      ? (scoredResults.reduce((sum, r) => sum + r.score, 0) / scoredResults.length).toFixed(2)
      : "0.00";
  const maxScore =
    scoredResults.length > 0
      ? Math.max(...scoredResults.map((r) => r.score)).toFixed(2)
      : "0.00";
  const minScore =
    scoredResults.length > 0
      ? Math.min(...scoredResults.map((r) => r.score)).toFixed(2)
      : "0.00";
  const passedCount = rawResults.filter((r) => r.isPassed === true).length;
  const passRate =
    totalSubmissions > 0
      ? Math.round((passedCount / totalSubmissions) * 100)
      : 0;

  const handleExportCsv = () => {
    if (!quiz || rawResults.length === 0) {
      toast.warning("Chưa có kết quả nộp bài nào để xuất file");
      return;
    }

    try {
      exportResultsToCsv({
        quizTitle: quiz.title,
        roomCode: quiz.code,
        subject: quiz.subject,
        results: filteredResults,
      });
      toast.success("Đã xuất file bảng điểm CSV thành công!");
    } catch {
      toast.error("Không thể xuất file bảng điểm. Vui lòng thử lại!");
    }
  };

  const handleExportQuestionAnalytics = () => {
    if (!quiz || rawResults.length === 0) {
      toast.warning("Chưa có kết quả nộp bài nào để phân tích");
      return;
    }

    try {
      exportQuestionAnalyticsToCsv({
        quizTitle: quiz.title,
        analytics: questionAnalytics,
      });
      toast.success("Đã xuất file phân tích câu hỏi CSV thành công!");
    } catch {
      toast.error("Không thể xuất file phân tích câu hỏi. Vui lòng thử lại!");
    }
  };

  if (!quiz) {
    return (
      <div className="max-w-md mx-auto my-16 text-center space-y-4">
        <AlertCircle className="h-10 w-10 text-rose-600 mx-auto" />
        <h2 className="text-xl font-bold theme-text-primary">Không tìm thấy bài thi</h2>
        <Button variant="outline" onClick={() => navigate("/teacher/quizzes")}>
          Quay lại danh sách đề thi
        </Button>
      </div>
    );
  }

  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}p ${secs < 10 ? "0" : ""}${secs}s`;
  };

  return (
    <div className="space-y-8 pb-16">
      {/* Header Bar */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b theme-border pb-5">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => navigate(classroomId ? `/teacher/classes/${classroomId}` : "/teacher/quizzes")}
              leftIcon={<ArrowLeft className="h-4 w-4" />}
              className="p-0 h-auto theme-text-muted theme-hover-text-primary"
            >
              {classroomId ? "Quay lại lớp học" : "Danh sách đề thi"}
            </Button>
            <span className="text-neutral-300">/</span>
            <Badge variant="secondary" size="sm">
              {quiz.subject}
            </Badge>
          </div>

          <h1 className="page-heading">
            Bảng điểm & Thống kê: {quiz.title}
          </h1>
          <p className="text-xs sm:text-sm theme-text-muted">
            Mã phòng: <span className="font-mono font-bold text-teal-700">{quiz.code}</span> ·{" "}
            Tổng số: <strong>{quiz.totalQuestions} câu hỏi</strong> · Điểm đạt yêu cầu:{" "}
            <strong>{quiz.settings.passPercentage}%</strong>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={handleExportCsv}
            leftIcon={<Download className="h-4 w-4 text-emerald-600" />}
            className="font-semibold"
          >
            Xuất Excel / CSV
          </Button>
          <Button
            variant="primary"
            size="sm"
            onClick={() => navigate(`/teacher/quiz/${quiz.id}/review`)}
            leftIcon={<BookOpen className="h-4 w-4" />}
          >
            Xem đề gốc
          </Button>
        </div>
      </div>

      <Card className="overflow-hidden theme-border shadow-xs">
        <CardContent className="space-y-4 p-5">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2 className="text-lg font-bold theme-text-primary">Theo dõi tiến độ theo lớp</h2>
              <p className="mt-1 text-sm theme-text-secondary">Tình trạng làm bài của học sinh được giao bài trong lớp.</p>
            </div>
            {tracking && <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs font-medium theme-text-secondary">
              <span>Tổng {tracking.summary.total}</span><span>Đã nộp {tracking.summary.submittedOnTime}</span><span>Nộp muộn {tracking.summary.submittedLate}</span><span>Đang làm {tracking.summary.inProgress}</span><span>Chưa nộp {tracking.summary.notSubmitted}</span>
            </div>}
          </div>
          {isTrackingLoading ? <p className="text-sm theme-text-muted">Đang tải tiến độ lớp…</p> : trackingError ? <p className="rounded-lg border theme-border p-3 text-sm theme-text-secondary">{trackingError}</p> : !tracking || tracking.rows.length === 0 ? <p className="rounded-lg theme-surface-muted p-4 text-sm theme-text-secondary">Chưa có lớp nào được giao bài thi này.</p> : (
            <div className="overflow-x-auto rounded-xl border theme-border">
              <table className="w-full min-w-[620px] text-left text-sm">
                <thead className="theme-surface-muted theme-text-secondary"><tr><th className="px-4 py-3 font-semibold">Học sinh</th><th className="px-4 py-3 font-semibold">Lớp</th><th className="px-4 py-3 font-semibold">Trạng thái</th><th className="px-4 py-3 font-semibold">Lượt làm</th><th className="px-4 py-3 text-right font-semibold">Điểm</th></tr></thead>
                <tbody className="divide-y theme-border">{tracking.rows.map((row, index) => {
                  const statusLabel = row.status === "submitted_late" ? "Nộp muộn" : row.status === "submitted_on_time" ? "Đã nộp đúng hạn" : row.status === "in_progress" ? "Đang làm" : "Chưa nộp";
                  return <tr key={`${row.classroomId ?? "class"}-${row.studentUid ?? row.invitedEmail}-${index}`}>
                    <td className="px-4 py-3"><div className="font-medium theme-text-primary">{row.studentName || row.invitedEmail}</div>{row.studentName && <div className="text-xs theme-text-muted">{row.invitedEmail}</div>}</td>
                    <td className="px-4 py-3 theme-text-secondary">{row.classroomName || "—"}</td>
                    <td className="px-4 py-3"><span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${row.status === "submitted_late" ? "bg-amber-100 text-amber-900" : row.status === "submitted_on_time" ? "bg-emerald-100 text-emerald-900" : "bg-blue-100 text-blue-900"}`}>{statusLabel}</span></td>
                    <td className="px-4 py-3 theme-text-secondary">{row.attemptCount}</td>
                    <td className="px-4 py-3 text-right font-mono font-semibold theme-text-primary">{row.score === null ? "—" : row.score.toFixed(2)}</td>
                  </tr>;
                })}</tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Question Level Analytics */}
      <Card className="overflow-hidden theme-border shadow-xs">
        <CardContent className="p-5">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <h2 className="text-lg font-bold theme-text-primary">Phân tích theo câu hỏi</h2>
              <p className="mt-1 max-w-3xl text-xs leading-relaxed theme-text-muted">
                Tỷ lệ đúng tính trên lượt có dữ liệu. Với câu nhiều lựa chọn, tổng lượt chọn có thể cao hơn số bài làm. Mẫu nhỏ chỉ mang tính tham khảo.
              </p>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={handleExportQuestionAnalytics}
              disabled={rawResults.length === 0}
              leftIcon={<Download className="h-4 w-4 text-emerald-600" />}
              className="shrink-0 font-semibold"
            >
              Tải CSV theo câu
            </Button>
          </div>

          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[760px] text-left text-xs theme-text-secondary">
              <thead className="border-b theme-border theme-surface-muted text-[11px] font-bold uppercase tracking-wider theme-text-secondary">
                <tr>
                  <th className="px-3 py-3">Câu hỏi</th>
                  <th className="px-3 py-3 text-center">Lượt có dữ liệu</th>
                  <th className="px-3 py-3 text-center">Đúng</th>
                  <th className="px-3 py-3 text-center">Bỏ trống</th>
                  <th className="px-3 py-3">Phân bố lựa chọn</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100">
                {questionAnalytics.map((item) => (
                  <tr key={item.questionId} className="align-top">
                    <td className="max-w-sm px-3 py-3 font-medium theme-text-primary">
                      <span className="mr-1 font-bold text-teal-700">Câu {item.order}.</span>
                      <MathRenderer content={item.content} />
                    </td>
                    <td className="px-3 py-3 text-center font-mono">
                      {item.attemptCount === 0 ? "—" : item.attemptCount}
                    </td>
                    <td className="px-3 py-3 text-center">
                      {item.attemptCount === 0 ? (
                        <span className="theme-text-muted">—</span>
                      ) : (
                        <span className="font-mono font-bold text-emerald-700">
                          {item.correctCount}/{item.attemptCount} · {item.accuracyPercent}%
                        </span>
                      )}
                    </td>
                    <td className="px-3 py-3 text-center font-mono">
                      {item.attemptCount === 0 ? "—" : item.skippedCount}
                    </td>
                    <td className="min-w-[250px] px-3 py-3">
                      {item.attemptCount === 0 ? (
                        <span className="theme-text-muted">Chưa có dữ liệu câu hỏi</span>
                      ) : item.options.length === 0 ? (
                        <span className="theme-text-muted">Không có phương án</span>
                      ) : (
                        <div className="space-y-1.5">
                          {item.options.map((option) => {
                            const count = item.optionCounts[option.id];
                            const width = Math.min(
                              100,
                              Math.round((count / item.attemptCount) * 100),
                            );
                            return (
                              <div key={option.id} className="flex items-center gap-2">
                                <span className="w-4 shrink-0 font-mono font-bold theme-text-secondary">
                                  {option.id}
                                </span>
                                <span
                                  className="w-28 shrink-0 truncate theme-text-muted"
                                  title={option.content}
                                >
                                  {option.content}
                                </span>
                                <div className="h-1.5 min-w-10 flex-1 overflow-hidden rounded-full theme-surface-muted">
                                  <div
                                    className="h-full rounded-full bg-teal-500"
                                    style={{ width: `${width}%` }}
                                  />
                                </div>
                                <span className="w-6 shrink-0 text-right font-mono theme-text-muted">
                                  {count}
                                </span>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Analytics Highlights */}
      <div className="grid gap-4 sm:grid-cols-4">
        <Card hoverEffect>
          <CardContent className="p-5 flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold theme-text-muted">Số bài nộp</p>
              <p className="text-2xl font-extrabold text-teal-900 mt-1 font-mono">
                {totalSubmissions}
              </p>
            </div>
            <div className="flex h-10 w-10 items-center justify-center rounded-md bg-blue-50 text-blue-700">
              <Award className="h-5 w-5" />
            </div>
          </CardContent>
        </Card>

        <Card hoverEffect>
          <CardContent className="p-5 flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold theme-text-muted">Điểm trung bình</p>
              <p className="text-2xl font-extrabold text-teal-900 mt-1 font-mono">
                {averageScore} <span className="text-sm font-normal theme-text-muted">/ 10</span>
              </p>
            </div>
            <div className="flex h-10 w-10 items-center justify-center rounded-md theme-surface-muted theme-text-secondary">
              <TrendingUp className="h-5 w-5" />
            </div>
          </CardContent>
        </Card>

        <Card hoverEffect>
          <CardContent className="p-5 flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold theme-text-muted">Cao nhất / Thấp nhất</p>
              <p className="text-2xl font-extrabold text-emerald-900 mt-1 font-mono">
                {maxScore} <span className="text-xs font-normal theme-text-muted">/ {minScore}</span>
              </p>
            </div>
            <div className="flex h-10 w-10 items-center justify-center rounded-md bg-emerald-50 text-emerald-700">
              <Award className="h-5 w-5" />
            </div>
          </CardContent>
        </Card>

        <Card hoverEffect>
          <CardContent className="p-5 flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold theme-text-muted">Tỉ lệ đạt yêu cầu</p>
              <p className="text-2xl font-extrabold text-teal-700 mt-1 font-mono">
                {passRate}%
              </p>
            </div>
            <div className="flex h-10 w-10 items-center justify-center rounded-md bg-blue-50 text-blue-700">
              <CheckCircle2 className="h-5 w-5" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col gap-4 rounded-lg border theme-border theme-surface p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="w-full sm:max-w-xs">
          <Input
            placeholder="Tìm theo tên học sinh, lớp..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            leftIcon={<Search className="h-4 w-4" />}
          />
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-1.5 text-xs font-medium theme-text-secondary">
            <Filter className="h-4 w-4 theme-text-muted" />
            <span>Trạng thái:</span>
            <select
              value={filterStatus}
              onChange={(e) =>
                setFilterStatus(e.target.value as "all" | "passed" | "failed")
              }
              className="rounded-lg border theme-border-strong theme-surface px-2.5 py-1 text-xs theme-text-secondary focus:outline-hidden focus:ring-1 focus:ring-teal-500 cursor-pointer"
            >
              <option value="all">Tất cả</option>
              <option value="passed">Đạt (Passed)</option>
              <option value="failed">Chưa đạt</option>
            </select>
          </div>

          <div className="flex items-center gap-1.5 text-xs font-medium theme-text-secondary">
            <span>Sắp xếp:</span>
            <select
              value={sortBy}
              onChange={(e) =>
                setSortBy(
                  e.target.value as "score_desc" | "score_asc" | "time_desc"
                )
              }
              className="rounded-lg border theme-border-strong theme-surface px-2.5 py-1 text-xs theme-text-secondary focus:outline-hidden focus:ring-1 focus:ring-teal-500 cursor-pointer"
            >
              <option value="score_desc">Điểm cao nhất</option>
              <option value="score_asc">Điểm thấp nhất</option>
              <option value="time_desc">Nộp bài mới nhất</option>
            </select>
          </div>
        </div>
      </div>

      {/* Submissions Table */}
      <Card className="overflow-hidden theme-border shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs theme-text-secondary">
            <thead className="theme-surface-muted theme-text-secondary font-bold border-b theme-border uppercase tracking-wider text-[11px]">
              <tr>
                <th className="py-3.5 px-4 w-12 text-center">STT</th>
                <th className="py-3.5 px-4">Họ và tên thí sinh</th>
                <th className="py-3.5 px-4">Lớp</th>
                <th className="py-3.5 px-4 text-center">Điểm số</th>
                <th className="py-3.5 px-4 text-center">Số câu đúng</th>
                <th className="py-3.5 px-4 text-center">Tỉ lệ</th>
                <th className="py-3.5 px-4 text-center">Xếp loại</th>
                <th className="py-3.5 px-4 text-center">Trạng thái</th>
                <th className="py-3.5 px-4">Thời gian</th>
                <th className="py-3.5 px-4 text-center">Giám sát</th>
                <th className="py-3.5 px-4">Thời điểm nộp</th>
                <th className="py-3.5 px-4 text-right">Chi tiết</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-neutral-100 font-medium">
              {filteredResults.length > 0 ? (
                filteredResults.map((item, idx) => (
                  <tr key={item.id} className="theme-hover-surface transition">
                    <td className="py-3 px-4 text-center font-mono theme-text-muted">
                      {idx + 1}
                    </td>
                    <td className="py-3 px-4 font-bold theme-text-primary">
                      {item.studentName}
                    </td>
                    <td className="py-3 px-4 font-mono theme-text-secondary">
                      {item.studentClass || "—"}
                    </td>
                    <td className="py-3 px-4 text-center font-black font-mono text-sm text-teal-700">
                      {item.score !== null ? item.score.toFixed(2) : "Đã ẩn"}
                    </td>
                    <td className="py-3 px-4 text-center font-mono font-semibold theme-text-secondary">
                      {item.correctCount !== null
                        ? `${item.correctCount} / ${item.totalQuestions}`
                        : `— / ${item.totalQuestions}`}
                    </td>
                    <td className="py-3 px-4 text-center font-mono font-semibold theme-text-secondary">
                      {item.percentage !== null ? `${item.percentage}%` : "—"}
                    </td>
                    <td className="py-3 px-4 text-center">
                      <span className="font-semibold text-[11px] theme-text-secondary">
                        {item.academicRank ||
                          (item.score === null
                            ? "—"
                            : item.score >= 8
                            ? "Giỏi"
                            : item.score >= 6.5
                            ? "Khá"
                            : "Trung bình")}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-center">
                      {item.isPassed === null ? (
                        <Badge variant="secondary" size="sm">
                          Đã ẩn
                        </Badge>
                      ) : (
                        <Badge
                          variant={item.isPassed ? "success" : "destructive"}
                          size="sm"
                          dot
                        >
                          {item.isPassed ? "Đạt" : "Chưa đạt"}
                        </Badge>
                      )}
                    </td>
                    <td className="py-3 px-4 font-mono theme-text-muted">
                      {formatDuration(item.timeSpentSeconds)}
                    </td>
                    <td className="py-3 px-4 text-center">
                      {(() => {
                        const tabCount = getResultTabSwitchCount(item);
                        if (!quiz?.settings.antiCheatEnabled && tabCount === 0) {
                          return <span className="text-[11px] theme-text-muted">Tắt</span>;
                        }
                        return (
                          <Badge variant={tabCount > 0 ? "warning" : "success"} size="sm">
                            {tabCount} lần
                          </Badge>
                        );
                      })()}
                    </td>
                    <td className="py-3 px-4 theme-text-muted">
                      {new Date(item.submittedAt).toLocaleTimeString("vi-VN", {
                        hour: "2-digit",
                        minute: "2-digit",
                      })}{" "}
                      - {new Date(item.submittedAt).toLocaleDateString("vi-VN")}
                    </td>
                    <td className="py-3 px-4 text-right">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setSelectedResult(item)}
                        leftIcon={<Eye className="h-3.5 w-3.5" />}
                        className="h-7 text-xs font-semibold text-teal-700 hover:bg-teal-50"
                      >
                        Xem bài
                      </Button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={12} className="py-12 text-center theme-text-muted">
                    Chưa có học sinh nào nộp bài thi phù hợp với bộ lọc hiện tại.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Student Detail Test Paper Modal */}
      {selectedResult && (
        <Modal
          isOpen={!!selectedResult}
          onClose={() => setSelectedResult(null)}
          title={`Bài làm của thí sinh: ${selectedResult.studentName}`}
          description={`Điểm số: ${
            selectedResult.score !== null ? `${selectedResult.score.toFixed(2)} / 10` : "Đã ẩn"
          } · Đúng ${selectedResult.correctCount ?? "—"}/${selectedResult.totalQuestions} câu · Nộp lúc: ${new Date(selectedResult.submittedAt).toLocaleString("vi-VN")}`}
          footer={
            <Button variant="outline" onClick={() => setSelectedResult(null)}>
              Đóng cửa sổ
            </Button>
          }
        >
          <div className="space-y-4 max-h-[70vh] overflow-y-auto pr-1">
            {selectedResult.details.map((q, qIdx) => {
              const optionsToRender =
                q.options ||
                quiz.questions.find((x) => x.id === q.questionId)?.options ||
                [];

              return (
                <div
                  key={q.questionId || qIdx}
                  className={`rounded-xl border p-4 space-y-3 ${
                    q.isCorrect
                      ? "border-emerald-200 bg-emerald-50/20"
                      : "border-rose-200 bg-rose-50/20"
                  }`}
                >
                  <div className="flex items-center justify-between text-xs font-bold">
                    <Badge variant={q.isCorrect ? "success" : "destructive"} size="sm">
                      Câu {q.order || qIdx + 1}
                    </Badge>
                    <span className={q.isCorrect ? "text-emerald-700" : "text-rose-700"}>
                      {q.isCorrect ? `Đúng (+${q.pointsEarned}đ)` : `Sai (${q.pointsEarned}đ)`}
                    </span>
                  </div>

                  <div className="text-sm font-medium theme-text-primary leading-relaxed">
                    <MathRenderer content={q.content} />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                    {optionsToRender.map((opt) => {
                      const isSelected = q.selectedAnswers.includes(opt.id);
                      const isCorrect = q.correctAnswers.includes(opt.id);

                      let style = "theme-border theme-surface theme-text-secondary";
                      if (isSelected && isCorrect) {
                        style = "border-emerald-500 bg-emerald-50 text-emerald-950 font-bold";
                      } else if (isSelected && !isCorrect) {
                        style = "border-rose-500 bg-rose-50 text-rose-950 font-bold";
                      } else if (!isSelected && isCorrect && !q.isCorrect) {
                        style = "border-emerald-500 bg-emerald-50/60 text-emerald-950 border-dashed font-medium";
                      }

                      return (
                        <div
                          key={opt.id}
                          className={`flex items-start gap-2 rounded-lg border p-2 text-xs ${style}`}
                        >
                          <span className="font-mono font-bold">{opt.id}.</span>
                          <div className="flex-1">
                            <MathRenderer content={opt.content} />
                          </div>
                          {isSelected && isCorrect && (
                            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
                          )}
                          {isSelected && !isCorrect && (
                            <XCircle className="h-3.5 w-3.5 text-rose-600 shrink-0" />
                          )}
                        </div>
                      );
                    })}
                  </div>

                  {q.explanation && (
                    <div className="rounded-lg bg-teal-50/80 p-2.5 text-xs text-teal-950 border border-teal-100">
                      <strong>Lời giải: </strong>
                      <MathRenderer content={q.explanation} />
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </Modal>
      )}
    </div>
  );
}

export default QuizResultsView;
