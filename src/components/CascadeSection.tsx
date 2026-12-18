import React, { useEffect, useRef, useState } from 'react';

interface CascadeSectionProps {
  index: number;
  isFirst: boolean;
  scrollRootRef: React.RefObject<HTMLDivElement | null>;
  registerSectionRef: (index: number, el: HTMLDivElement | null) => void;
  children: React.ReactNode;
}

export const CascadeSection: React.FC<CascadeSectionProps> = ({
  index,
  isFirst,
  scrollRootRef,
  registerSectionRef,
  children,
}) => {
  const localRef = useRef<HTMLDivElement | null>(null);
  const [stage, setStage] = useState<0 | 1 | 2>(isFirst ? 1 : 0);

  const setRefs = (el: HTMLDivElement | null) => {
    localRef.current = el;
    registerSectionRef(index, el);
  };

  useEffect(() => {
    if (isFirst) {
      const raf = window.requestAnimationFrame(() => setStage(2));
      return () => window.cancelAnimationFrame(raf);
    }

    const el = localRef.current;
    const root = scrollRootRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setStage(2);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const visibleHeight = entry.intersectionRect.height;
          if (entry.intersectionRatio >= 0.16 || visibleHeight >= 130) {
            setStage(2);
            observer.disconnect();
          } else if (entry.intersectionRatio >= 0.02 || visibleHeight >= 8) {
            setStage((prev) => (prev < 1 ? 1 : prev));
          }
        }
      },
      {
        root,
        rootMargin: '0px 0px -3% 0px',
        threshold: [0.02, 0.08, 0.16, 0.28],
      }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [isFirst, scrollRootRef]);

  return (
    <div
      ref={setRefs}
      data-stage={stage}
      className={`cascade-section w-full ${
        isFirst ? 'pt-14 pb-10 sm:pt-16 sm:pb-12' : 'py-10 sm:py-14'
      } min-h-[80dvh] flex flex-col justify-center`}
    >
      {children}
    </div>
  );
};
