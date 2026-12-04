import { useState, useEffect } from "react";
import { useNavigate, useSearchParams, Link } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Mail,
  Lock,
  User as UserIcon,
  ArrowRight,
  AlertCircle,
  Check,
  KeyRound,
  Eye,
  EyeOff,
} from "lucide-react";
import { useAuthStore } from "@/store/authStore";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { useToast } from "@/hooks/useToast";
import { otpVerifySchema, registerSchema, type RegisterFormData } from "@/lib/validations/auth";
import { getPostLoginRedirect, preloadDashboardForRole } from "@/routes/navigation";

export function Register() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const redirect = searchParams.get("redirect");

  const registerUser = useAuthStore((state) => state.register);
  const verifyEmailOtp = useAuthStore((state) => state.verifyEmailOtp);
  const resendSignupOtp = useAuthStore((state) => state.resendSignupOtp);
  const isLoading = useAuthStore((state) => state.isLoading);
  const toast = useToast();

  const [authError, setAuthError] = useState<string | null>(null);
  const [pendingEmail, setPendingEmail] = useState<string | null>(null);
  const [otpCode, setOtpCode] = useState("");
  const [otpCooldown, setOtpCooldown] = useState(0);
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);
  const [isConfirmVisible, setIsConfirmVisible] = useState(false);

  useEffect(() => {
    if (otpCooldown <= 0) return;
    const timer = window.setTimeout(() => setOtpCooldown((c) => Math.max(0, c - 1)), 1000);
    return () => window.clearTimeout(timer);
  }, [otpCooldown]);

  // Pre-warm student dashboard chunk in idle time for instant navigation
  useEffect(() => {
    if (typeof requestIdleCallback !== "undefined") {
      requestIdleCallback(() => {
        preloadDashboardForRole("student");
      });
    } else {
      const timer = setTimeout(() => {
        preloadDashboardForRole("student");
      }, 500);
      return () => clearTimeout(timer);
    }
  }, []);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<RegisterFormData>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      fullName: "",
      email: "",
      password: "",
      confirmPassword: "",
      role: "student",
    },
  });
  const password = watch("password", "");
  const passwordChecks = [
    { label: "Ít nhất 8 ký tự", passed: password.length >= 8 },
    { label: "Có chữ hoa (A–Z)", passed: /[A-Z]/.test(password) },
    { label: "Có số (0–9)", passed: /\d/.test(password) },
    { label: "Có ký tự đặc biệt", passed: /[\p{P}\p{S}]/u.test(password) },
  ];
  const passwordScore = passwordChecks.filter(check => check.passed).length;
  const passwordStrength = password.length === 0
    ? "Chưa nhập"
    : passwordScore === 4
      ? "Mạnh"
      : passwordScore === 3
        ? "Trung bình"
        : "Yếu";
  const strengthColor = password.length === 0
    ? "theme-text-muted"
    : passwordScore === 4
      ? "text-status-success"
      : passwordScore === 3
        ? "text-status-warning"
        : "text-status-danger";
  const strengthBarColor = passwordScore === 4
    ? "bg-status-success"
    : passwordScore === 3
      ? "bg-status-warning"
      : passwordScore > 0
        ? "bg-status-danger"
        : "theme-surface-inset";
  const onSubmit = async (data: RegisterFormData) => {
    setAuthError(null);
    try {
      const newUser = await registerUser(data);
      if (newUser.needsEmailVerification) {
        setPendingEmail(newUser.email);
        setOtpCooldown(60);
        toast.success("Mã OTP xác minh đã được gửi tới email của bạn.", "Xác minh email");
        return;
      }
      preloadDashboardForRole(newUser.role);
      toast.success(
        `Chúc mừng ${newUser.fullName} đã đăng ký tài khoản thành công!`,
        "Đăng ký thành công"
      );
      navigate(getPostLoginRedirect(newUser.role, redirect), {
        replace: true,
      });
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : "Đăng ký thất bại, vui lòng thử lại";
      setAuthError(message);
      toast.error(message, "Đăng ký không thành công");
    }
  };

  const handleVerifySignupOtp = async () => {
    if (!pendingEmail) return;
    const parsed = otpVerifySchema.safeParse({ email: pendingEmail, token: otpCode, type: "signup" });
    if (!parsed.success) {
      setAuthError(parsed.error.issues[0]?.message || "Mã OTP không hợp lệ.");
      return;
    }
    setAuthError(null);
    try {
      const verifiedUser = await verifyEmailOtp(parsed.data);
      preloadDashboardForRole(verifiedUser.role);
      toast.success(`Chào mừng ${verifiedUser.fullName}!`, "Xác minh email thành công");
      navigate(getPostLoginRedirect(verifiedUser.role, redirect), { replace: true });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Mã OTP không đúng hoặc đã hết hạn.";
      setAuthError(message);
      toast.error(message);
    }
  };

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight theme-text-primary">
          Tạo tài khoản
        </h1>
        <p className="mt-1 text-sm theme-text-muted">
          Đăng ký yêu cầu xác thực mã OTP gửi qua email để kích hoạt tài khoản. Tài khoản mới sẽ bắt đầu ở vai trò học sinh.
        </p>
      </div>

      {/* Backend / General Error Alert */}
      {authError && (
        <div className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-800 dark:border-rose-900/60 dark:bg-rose-950/50 dark:text-rose-200">
          <AlertCircle className="h-4 w-4 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" />
          <span>{authError}</span>
        </div>
      )}

      {/* Register Form or OTP Verification */}
      {pendingEmail ? (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void handleVerifySignupOtp();
          }}
          className="space-y-4"
        >
          <p className="text-sm theme-text-secondary">
            Nhập mã OTP đã được gửi tới <strong>{pendingEmail}</strong> để hoàn tất kích hoạt tài khoản.
          </p>
          <Input
            label="Mã xác minh OTP"
            type="text"
            inputMode="numeric"
            placeholder="Nhập mã 6–8 chữ số"
            leftIcon={<KeyRound className="h-4 w-4" />}
            value={otpCode}
            onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, "").slice(0, 8))}
          />
          <div className="flex items-center justify-between gap-2">
            <Button
              type="button"
              variant="link"
              size="sm"
              className="min-h-8 text-xs"
              onClick={() => {
                setPendingEmail(null);
                setOtpCode("");
                setAuthError(null);
                setOtpCooldown(0);
              }}
            >
              Quay lại / Đổi email
            </Button>
            <Button
              type="button"
              variant="link"
              size="sm"
              className="min-h-8 text-xs"
              disabled={otpCooldown > 0 || isLoading}
              onClick={async () => {
                setAuthError(null);
                try {
                  await resendSignupOtp(pendingEmail);
                  setOtpCooldown(60);
                  toast.success("Đã gửi lại mã OTP.");
                } catch (err) {
                  setAuthError(err instanceof Error ? err.message : "Không thể gửi lại mã OTP.");
                }
              }}
            >
              {otpCooldown > 0 ? `Gửi lại mã (${otpCooldown}s)` : "Gửi lại mã OTP"}
            </Button>
          </div>
          <Button
            type="submit"
            variant="primary"
            className="h-11 w-full"
            isLoading={isLoading}
            rightIcon={<ArrowRight className="h-4 w-4" />}
          >
            Xác minh & hoàn tất
          </Button>
        </form>
      ) : (
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-3">
        <Input
          label="Họ và tên"
          placeholder="Nguyễn Văn A"
          leftIcon={<UserIcon className="h-4 w-4" />}
          error={errors.fullName?.message}
          autoComplete="name"
          {...register("fullName")}
        />

        <Input
          label="Email"
          type="email"
          placeholder="student@qizzone.edu.vn"
          leftIcon={<Mail className="h-4 w-4" />}
          error={errors.email?.message}
          autoComplete="email"
          {...register("email")}
        />

        <div className="space-y-2">
          <Input
            label="Mật khẩu"
            type={isPasswordVisible ? "text" : "password"}
            placeholder="••••••••"
            leftIcon={<Lock className="h-4 w-4" />}
            rightIcon={(
              <button
                type="button"
                aria-label={isPasswordVisible ? "Ẩn mật khẩu" : "Hiện mật khẩu"}
                aria-pressed={isPasswordVisible}
                onClick={() => setIsPasswordVisible((visible) => !visible)}
                className="flex h-7 w-7 items-center justify-center rounded theme-text-muted transition theme-hover-text-primary focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-primary"
              >
                {isPasswordVisible ? <EyeOff className="h-4 w-4" aria-hidden="true" /> : <Eye className="h-4 w-4" aria-hidden="true" />}
              </button>
            )}
            error={errors.password?.message}
            helperText="Dùng chữ hoa, số và ký tự đặc biệt để tăng độ mạnh."
            autoComplete="new-password"
            {...register("password")}
          />
          <div role="group" aria-label="Độ mạnh mật khẩu" className="space-y-2 text-xs">
            <div className="flex items-center justify-between gap-2">
              <span className="theme-text-muted">Độ mạnh mật khẩu</span>
              <span className={`font-medium ${strengthColor}`}>{passwordStrength}</span>
            </div>
            <div className="grid grid-cols-4 gap-1.5" aria-hidden="true">
              {passwordChecks.map((check, index) => (
                <span
                  key={check.label}
                  className={`h-1.5 rounded-full transition-colors ${index < passwordScore ? strengthBarColor : "theme-surface-inset"}`}
                />
              ))}
            </div>
            <ul className="grid grid-cols-2 gap-x-3 gap-y-1">
              {passwordChecks.map(({ label, passed }) => (
                <li key={label} className={`flex items-center gap-1.5 ${passed ? "text-status-success" : "theme-text-muted"}`}>
                  {passed ? (
                    <Check className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  ) : (
                    <span className="ml-1 h-1.5 w-1.5 shrink-0 rounded-full bg-current" aria-hidden="true" />
                  )}
                  <span>{label}</span>
                  <span className="sr-only">{passed ? "đã đạt" : "chưa đạt"}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <Input
          label="Xác nhận mật khẩu"
          type={isConfirmVisible ? "text" : "password"}
          placeholder="••••••••"
          leftIcon={<Lock className="h-4 w-4" />}
          rightIcon={(
            <button
              type="button"
              aria-label={isConfirmVisible ? "Ẩn mật khẩu xác nhận" : "Hiện mật khẩu xác nhận"}
              aria-pressed={isConfirmVisible}
              onClick={() => setIsConfirmVisible((visible) => !visible)}
              className="flex h-7 w-7 items-center justify-center rounded theme-text-muted transition theme-hover-text-primary focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-primary"
            >
              {isConfirmVisible ? <EyeOff className="h-4 w-4" aria-hidden="true" /> : <Eye className="h-4 w-4" aria-hidden="true" />}
            </button>
          )}
          error={errors.confirmPassword?.message}
          autoComplete="new-password"
          {...register("confirmPassword")}
        />

        <Button
          type="submit"
          variant="primary"
          className="mt-1 h-11 w-full"
          isLoading={isLoading}
          rightIcon={<ArrowRight className="h-4 w-4" />}
        >
          {isLoading ? "Đang xử lý..." : "Hoàn tất đăng ký"}
        </Button>
      </form>
      )}

      <div className="border-t theme-border pt-3.5 text-center text-sm theme-text-muted">
        Đã có tài khoản?{" "}
        <Link
          to={redirect ? `/login?redirect=${encodeURIComponent(redirect)}` : "/login"}
          className="theme-link font-semibold hover:underline"
        >
          Đăng nhập ngay
        </Link>
      </div>
    </div>
  );
}

export default Register;
