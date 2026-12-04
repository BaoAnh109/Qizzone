import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  PlusCircle,
  FileQuestion,
  Users,
  CheckSquare,
  ArrowRight,
  FileUp,
  TrendingUp,
  BarChart2,
  School,
} from "lucide-react";
import type { Classroom } from "@qizzone/domain";
import { classroomService } from "@/services/classroomService";
import { useAuthStore } from "@/store/authStore";
import { useQuizStore } from "@/store/quizStore";
import { useExamSessionStore } from "@/store/examSessionStore";
import { Button } from "@/components/ui/Button";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";

export function TeacherDashboard() {
  const navigate = useNavigate();
  const user = useAuthStore((state) => state.user);
  const allQuizzes = useQuizStore((state) => state.quizzes);
  const results = useExamSessionStore((state) => state.results);
  const getResultsByQuiz = useExamSessionStore((state) => state.getResultsByQuiz);
  const [classrooms, setClassrooms] = useState<Classroom[]>([]);

  useEffect(() => {
    let cancelled = false;
    classroomService.listMyClassrooms()
      .then((items) => {
        if (!cancelled) setClassrooms(items.filter((item) => !item.isArchived));
      })
      .catch(() => {
        if (!cancelled) setClassrooms([]);
      });
    return () => { cancelled = true; };
  }, []);

  const quizzes = user?.role === "admin"
    ? allQuizzes
    : allQuizzes.filter((q) => q.teacherId === user?.id);

  const teacherSubmissions = user?.role === "admin"
    ? results
    : results.filter((r) => quizzes.some((q) => q.id === r.quizId));

  const publishedCount = quizzes.filter((q) => q.status === "published").length;
  const totalSubmissions = teacherSubmissions.length;
  const totalStudentsInClasses = classrooms.reduce((sum, cls) => sum + cls.memberCount, 0);

  const stats = [
    {
      title: "Tổng số đề thi",
      value: quizzes.length.toString(),
      change: `${publishedCount} đề đang mở thi`,
      icon: FileQuestion,
      color: "text-blue-700 bg-blue-50 border-blue-100 dark:text-blue-300 dark:bg-blue-950/40 dark:border-blue-800/50",
    },
    {
      title: "Lớp học đang quản lý",
      value: classrooms.length.toString(),
      change: `${totalStudentsInClasses} học sinh`,
      icon: School,
      color: "text-indigo-700 bg-indigo-50 border-indigo-100 dark:text-indigo-300 dark:bg-indigo-950/40 dark:border-indigo-800/50",
    },
    {
      title: "Lượt học sinh nộp bài",
      value: totalSubmissions.toString(),
      change: "Chấm điểm tự động",
      icon: Users,
      color: "text-emerald-600 bg-emerald-50 border-emerald-100 dark:text-emerald-300 dark:bg-emerald-950/40 dark:border-emerald-800/50",
    },
    {
      title: "Phòng thi đang mở",
      value: publishedCount.toString(),
      change: "Sẵn sàng đón thí sinh",
      icon: CheckSquare,
      color: "text-amber-700 bg-amber-50 border-amber-100 dark:text-amber-300 dark:bg-amber-950/40 dark:border-amber-800/50",
    },
  ];

  const recentQuizzes = quizzes.slice(0, 4);

  return (
    <div className="space-y-7 pb-12">
      <div className="flex flex-col justify-between gap-4 border-b theme-border pb-6 sm:flex-row sm:items-end">
        <div>
          <p className="text-sm font-medium text-blue-700">Tổng quan</p>
          <h1 className="page-heading mt-1">
            Xin chào, {user?.name || user?.fullName || "Thầy Cô"}
          </h1>
          <p className="page-description">
            Theo dõi đề thi, lượt nộp bài và nhanh chóng tạo nội dung mới.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Button
            variant="outline"
            onClick={() => navigate("/teacher/extract-quiz")}
            leftIcon={<FileUp className="h-4 w-4" />}
          >
            Nhập đề từ tệp
          </Button>

          <Button
            variant="primary"
            onClick={() => navigate("/teacher/create-quiz")}
            leftIcon={<PlusCircle className="h-4 w-4" />}
          >
            Tạo đề thi
          </Button>
        </div>
      </div>

      {/* Statistics Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat, idx) => {
          const Icon = stat.icon;
          return (
            <Card key={idx}>
              <CardContent>
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium theme-text-muted">
                    {stat.title}
                  </span>
                  <div
                    className={`flex h-10 w-10 items-center justify-center rounded-md border ${stat.color}`}
                  >
                    <Icon className="h-5 w-5" />
                  </div>
                </div>

                <div className="mt-4 flex items-end justify-between gap-4">
                  <span className="font-mono text-3xl font-semibold tracking-tight theme-text-primary">
                    {stat.value}
                  </span>
                  <span className="inline-flex items-center gap-1 text-right text-xs theme-text-muted">
                    <TrendingUp className="h-3.5 w-3.5" />
                    {stat.change}
                  </span>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Recent Quizzes List */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between pb-4">
          <div>
            <CardTitle className="text-lg">Đề thi gần đây</CardTitle>
            <CardDescription className="mt-1">
              Danh sách các đề thi bạn đã khởi tạo gần nhất.
            </CardDescription>
          </div>

          <Button
            variant="ghost"
            size="sm"
            onClick={() => navigate("/teacher/quizzes")}
            rightIcon={<ArrowRight className="h-4 w-4" />}
          >
            Xem tất cả
          </Button>
        </CardHeader>

        <CardContent className="p-0">
          <div className="divide-y divide-neutral-100">
            {recentQuizzes.map((quiz) => {
              const submissionCount = getResultsByQuiz(quiz.id).length;

              return (
                <div
                  key={quiz.id}
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 sm:px-6 theme-hover-surface transition"
                >
                  <div className="space-y-1.5 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-semibold text-sm theme-text-primary truncate">
                        {quiz.title}
                      </h3>
                      <Badge variant={quiz.status} size="sm" dot>
                        {quiz.status === "published"
                          ? "Đang mở"
                          : quiz.status === "closed"
                          ? "Đã đóng"
                          : "Bản nháp"}
                      </Badge>
                    </div>

                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs theme-text-muted">
                      <span className="font-medium theme-text-secondary">
                        {quiz.subject}
                      </span>
                      <span>•</span>
                      <span>{quiz.totalQuestions} câu hỏi</span>
                      <span>•</span>
                      <span>
                        {quiz.settings.durationMinutes === 0
                          ? "Vô thời hạn"
                          : `${quiz.settings.durationMinutes} phút`}
                      </span>
                      <span>•</span>
                      <span>
                        Mã phòng:{" "}
                        <strong className="font-mono text-teal-700">
                          {quiz.code}
                        </strong>
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => navigate(`/teacher/quiz/${quiz.id}/results`)}
                      leftIcon={<BarChart2 className="h-3.5 w-3.5 text-teal-700" />}
                      className="font-semibold text-xs"
                    >
                      Bảng điểm {submissionCount > 0 && `(${submissionCount})`}
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => navigate(`/teacher/quiz/${quiz.id}/review`)}
                      className="text-xs"
                    >
                      Xem đề
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Recent Classrooms */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between pb-4">
          <div>
            <CardTitle className="text-lg">Lớp học đang quản lý</CardTitle>
            <CardDescription className="mt-1">
              Truy cập nhanh các lớp học để quản lý học sinh, giao bài và xem sổ điểm.
            </CardDescription>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => navigate("/teacher/classes")}
            rightIcon={<ArrowRight className="h-4 w-4" />}
          >
            Quản lý lớp học
          </Button>
        </CardHeader>
        <CardContent>
          {classrooms.length === 0 ? (
            <div className="rounded-xl border border-dashed theme-border p-6 text-center text-sm theme-text-secondary">
              Bạn chưa tạo lớp học nào.{" "}
              <button
                type="button"
                onClick={() => navigate("/teacher/classes")}
                className="font-semibold text-blue-700 hover:underline cursor-pointer"
              >
                Tạo lớp học đầu tiên
              </button>
            </div>
          ) : (
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {classrooms.slice(0, 3).map((cls) => (
                <div
                  key={cls.id}
                  className="flex flex-col justify-between gap-3 rounded-xl border theme-border p-4 theme-hover-surface transition"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <h4 className="font-semibold theme-text-primary truncate">{cls.name}</h4>
                      <span className="font-mono text-xs font-bold text-blue-700">{cls.inviteCode}</span>
                    </div>
                    <p className="mt-1 text-xs theme-text-secondary">
                      {cls.subject || "Chưa có môn học"} · {cls.memberCount} học sinh · {cls.assignmentCount} bài tập
                    </p>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => navigate(`/teacher/classes/${cls.id}`)}
                  >
                    Vào lớp
                  </Button>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

export default TeacherDashboard;
