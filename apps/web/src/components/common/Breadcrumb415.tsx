/* Lucian UX/UI Prompt #415 · MIT License (c) 2026 Seokwoooo · https://lucianlabs.dev/uxui-prompt/#415 */
import { useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import "./Breadcrumb415.css";

export interface BreadcrumbStep {
  label: string;
  path: string;
}

interface Breadcrumb415Props {
  steps: BreadcrumbStep[];
}

export function Breadcrumb415({ steps }: Breadcrumb415Props) {
  const navigate = useNavigate();
  const stepKey = steps.map((s) => `${s.path}:${s.label}`).join("|");
  const [expandedKey, setExpandedKey] = useState<string | null>(null);
  const isExpanded = expandedKey === stepKey;
  const firstHiddenLinkRef = useRef<HTMLAnchorElement>(null);
  const homeLinkRef = useRef<HTMLAnchorElement>(null);

  const currentIndex = Math.max(0, steps.length - 1);
  const hasFoldableMiddle = currentIndex >= 3;
  const hiddenCount = hasFoldableMiddle ? currentIndex - 2 : 0;

  const handleNavigate = (index: number) => {
    const target = steps[index];
    if (!target || index === currentIndex) return;
    if (index === 0) {
      homeLinkRef.current?.focus({ preventScroll: true });
    }
    navigate(target.path);
  };

  return (
    <div className="u415">
      <nav className="u415-bc" aria-label="Breadcrumb">
        <ol className="u415-ol">
          {steps.map((step, index) => {
            const isHome = index === 0;
            const isCurrent = index === currentIndex;
            const isMiddle = index >= 1 && index < currentIndex - 1;
            const isShut = !isExpanded && hasFoldableMiddle && isMiddle;

            return (
              <li
                key={`${step.path}-${index}`}
                className={`u415-li${isShut ? " is-shut" : ""}`}
                inert={isShut ? true : undefined}
              >
                <span>
                  <span className="u415-in">
                    {!isHome && (
                      <span className="u415-sep" aria-hidden="true">
                        <svg viewBox="0 0 10 10">
                          <path d="M3.8 2 6.8 5l-3 3" />
                        </svg>
                      </span>
                    )}

                    {isHome ? (
                      <a
                        ref={homeLinkRef}
                        className="u415-a hm"
                        href={step.path}
                        aria-label={step.label}
                        onClick={(event) => {
                          event.preventDefault();
                          handleNavigate(index);
                        }}
                      >
                        <svg viewBox="0 0 16 16" aria-hidden="true">
                          <path d="M2.5 7 8 2.5 13.5 7v6.5H9.8V10H6.2v3.5H2.5z" />
                        </svg>
                      </a>
                    ) : isCurrent ? (
                      <h2 className="u415-cur" aria-current="page">
                        {step.label}
                      </h2>
                    ) : (
                      <a
                        ref={index === 1 ? firstHiddenLinkRef : undefined}
                        className="u415-a"
                        href={step.path}
                        onClick={(event) => {
                          event.preventDefault();
                          handleNavigate(index);
                        }}
                      >
                        {step.label}
                      </a>
                    )}
                  </span>
                </span>
              </li>
            );
          }).flatMap((node, index) => {
            if (index !== 0) return [node];
            const showMore = !isExpanded && hasFoldableMiddle;
            return [
              node,
              <li
                key="u415-more"
                className={`u415-li${!showMore ? " is-shut" : ""}`}
                inert={!showMore ? true : undefined}
              >
                <span>
                  <span className="u415-in">
                    <span className="u415-sep" aria-hidden="true">
                      <svg viewBox="0 0 10 10">
                        <path d="M3.8 2 6.8 5l-3 3" />
                      </svg>
                    </span>
                    <button
                      type="button"
                      className="u415-more"
                      aria-label={`Hiển thị ${hiddenCount} bước ẩn`}
                      aria-expanded={isExpanded}
                      onClick={() => {
                        setExpandedKey(stepKey);
                        requestAnimationFrame(() => {
                          firstHiddenLinkRef.current?.focus({ preventScroll: true });
                        });
                      }}
                    >
                      …
                    </button>
                  </span>
                </span>
              </li>,
            ];
          })}
        </ol>
      </nav>
    </div>
  );
}

export default Breadcrumb415;
