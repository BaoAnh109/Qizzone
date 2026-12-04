/* Lucian UX/UI Prompt #417 · MIT License (c) 2026 Seokwoooo · https://lucianlabs.dev/uxui-prompt/#417 */
import { useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from "react";
import { NavLink, useLocation } from "react-router-dom";
import {
  LayoutDashboard,
  PlusCircle,
  FileQuestion,
  GraduationCap,
  X,
  BookOpen,
  History,
  ShieldCheck,
  Users,
  School,
  Bug,
} from "lucide-react";
import { useAuthStore } from "@/store/authStore";
import { cn } from "@/lib/utils";
import "./Sidebar417.css";

interface SidebarProps {
  isOpenMobile?: boolean;
  onCloseMobile?: () => void;
}

export function Sidebar({ isOpenMobile, onCloseMobile }: SidebarProps) {
  const user = useAuthStore((state) => state.user);
  const location = useLocation();
  const sidebarId = useId();
  const mobileDrawerRef = useRef<HTMLDivElement>(null);
  const desktopNavRef = useRef<HTMLUListElement>(null);
  const pillRef = useRef<HTMLLIElement>(null);
  const itemRefs = useRef<(HTMLAnchorElement | null)[]>([]);
  const [isRail, setIsRail] = useState(false);

  useEffect(() => {
    if (!isOpenMobile || !onCloseMobile) return undefined;
    const previousActiveElement =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;
    mobileDrawerRef.current?.focus({ preventScroll: true });
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onCloseMobile();
      }
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      if (previousActiveElement && previousActiveElement.isConnected) {
        previousActiveElement.focus({ preventScroll: true });
      }
    };
  }, [isOpenMobile, onCloseMobile]);

  const menuItems = useMemo(() => {
    const teacherCoreMenuItems = [
      { label: "Bảng điều khiển", path: "/teacher", icon: LayoutDashboard, end: true },
      { label: "Lớp học", path: "/teacher/classes", icon: School },
      { label: "Tạo đề thi mới", path: "/teacher/create-quiz", icon: PlusCircle },
      { label: "Danh sách đề thi", path: "/teacher/quizzes", icon: FileQuestion },
    ];

    const teacherMenuItems = [
      ...teacherCoreMenuItems,
      { label: "Báo lỗi", path: "/teacher/bug-reports", icon: Bug },
    ];

    const studentMenuItems = [
      { label: "Vào phòng thi", path: "/student", icon: BookOpen, end: true },
      { label: "Lớp học của tôi", path: "/student/classes", icon: School },
      { label: "Lịch sử luyện tập", path: "/student/practice", icon: History, end: true },
      { label: "Báo lỗi", path: "/student/bug-reports", icon: Bug },
    ];

    const adminMenuItems = [
      { label: "Quản lý tài khoản", path: "/admin/accounts", icon: Users },
      { label: "Duyệt giáo viên", path: "/admin/teacher-approvals", icon: ShieldCheck },
      { label: "Báo lỗi hệ thống", path: "/admin/bug-reports", icon: Bug },
      ...teacherCoreMenuItems,
    ];

    if (user?.role === "admin") return adminMenuItems;
    if (user?.role === "teacher") return teacherMenuItems;
    return studentMenuItems;
  }, [user?.role]);

  useLayoutEffect(() => {
    const listEl = desktopNavRef.current;
    const pillEl = pillRef.current;
    if (!listEl || !pillEl) return;

    const activeAnchor = listEl.querySelector<HTMLAnchorElement>('a[aria-current="page"]');
    const activeLi = activeAnchor?.parentElement;
    if (activeLi) {
      pillEl.style.opacity = "1";
      pillEl.style.setProperty("--py", `${activeLi.offsetTop}px`);
    } else {
      pillEl.style.opacity = "0";
    }
  }, [location.pathname, menuItems]);

  const handleDesktopKeyDown = (event: React.KeyboardEvent<HTMLAnchorElement>, index: number) => {
    const targetIndex =
      event.key === "ArrowDown" ? index + 1 : event.key === "ArrowUp" ? index - 1 : null;
    if (targetIndex === null || !itemRefs.current[targetIndex]) return;
    event.preventDefault();
    itemRefs.current[targetIndex]?.focus();
  };

  return (
    <>
      {/* Desktop Collapsible Sidebar (#417) */}
      <div className={cn("u417 hidden lg:flex", isRail && "is-rail")}>
        <aside id={sidebarId} className="u417-sb" aria-label="Điều hướng chính">
          <NavLink to="/" className="u417-hd">
            <span className="u417-mk" aria-hidden="true">
              <GraduationCap className="h-[18px] w-[18px]" />
            </span>
            <b className="u417-lb">
              Qiz<span className="text-primary">zone</span>
            </b>
          </NavLink>

          <ul ref={desktopNavRef} className="u417-nav">
            <li ref={pillRef} className="u417-pl" aria-hidden="true" />
            {menuItems.map((item, index) => {
              const Icon = item.icon;
              return (
                <li key={item.path}>
                  <NavLink
                    ref={(el) => {
                      itemRefs.current[index] = el;
                    }}
                    to={item.path}
                    end={item.end}
                    title={item.label}
                    onKeyDown={(event) => handleDesktopKeyDown(event, index)}
                    className="u417-it"
                  >
                    <Icon aria-hidden="true" />
                    <span className="u417-lb">{item.label}</span>
                  </NavLink>
                </li>
              );
            })}
          </ul>

          <div className="u417-lb border-t theme-border pt-3 px-2">
            <p className="text-xs font-semibold theme-text-primary">Qizzone</p>
            <p className="mt-0.5 text-[11px] theme-text-muted">Thi trực tuyến &amp; Lớp học</p>
          </div>

          <button
            type="button"
            className="u417-tg"
            aria-controls={sidebarId}
            aria-expanded={!isRail}
            aria-label={isRail ? "Mở rộng thanh điều hướng" : "Thu gọn thanh điều hướng"}
            onClick={() => setIsRail((prev) => !prev)}
          >
            <svg viewBox="0 0 12 12" aria-hidden="true">
              <path d="M7.5 2.5 4 6l3.5 3.5" />
            </svg>
          </button>
        </aside>
      </div>

      {/* Mobile Drawer Overlay */}
      {isOpenMobile && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="fixed inset-0 bg-neutral-950/50 backdrop-blur-[1px]"
            onClick={onCloseMobile}
            aria-hidden="true"
          />

          <div
            ref={mobileDrawerRef}
            role="dialog"
            aria-modal="true"
            aria-label="Menu điều hướng"
            tabIndex={-1}
            className="fixed inset-y-0 left-0 flex w-72 max-w-[85vw] flex-col theme-surface shadow-xl focus:outline-hidden"
          >
            <div className="flex h-16 items-center justify-between border-b theme-border px-4">
              <NavLink to="/" className="flex items-center gap-2.5" onClick={onCloseMobile}>
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary text-white">
                  <GraduationCap className="h-[18px] w-[18px]" aria-hidden="true" />
                </div>
                <span className="font-display text-lg font-bold tracking-tight theme-text-primary">
                  Qiz<span className="text-primary">zone</span>
                </span>
              </NavLink>
              <button
                type="button"
                onClick={onCloseMobile}
                aria-label="Đóng menu"
                className="flex h-11 w-11 items-center justify-center rounded-lg theme-text-muted theme-hover-surface theme-hover-text-primary focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-primary cursor-pointer"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-3 py-4">
              <nav className="space-y-1" aria-label="Điều hướng di động">
                {menuItems.map((item) => {
                  const Icon = item.icon;
                  return (
                    <NavLink
                      key={item.path}
                      to={item.path}
                      end={item.end}
                      onClick={onCloseMobile}
                      className={({ isActive }) =>
                        cn(
                          "flex min-h-11 items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium transition-colors duration-150 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-primary",
                          isActive
                            ? "theme-nav-active font-semibold"
                            : "theme-text-secondary theme-hover-surface theme-hover-text-primary"
                        )
                      }
                    >
                      <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                      <span>{item.label}</span>
                    </NavLink>
                  );
                })}
              </nav>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export default Sidebar;
