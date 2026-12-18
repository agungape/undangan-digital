import React, { useCallback, useEffect, useRef, useState } from 'react';

export type CascadeFlowState = 'below' | 'peek-below' | 'center' | 'peek-above' | 'above';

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
  const [flow, setFlow] = useState<CascadeFlowState>(isFirst ? 'peek-below' : 'below');

  const setRefs = (el: HTMLDivElement | null) => {
    localRef.current = el;
    registerSectionRef(index, el);
  };

  const evaluatePosition = useCallback(() => {
    const el = localRef.current;
    const root = scrollRootRef.current;
    if (!el || !root) return;

    const rect = el.getBoundingClientRect();
    const rootRect = root.getBoundingClientRect();
    const H = rootRect.height || window.innerHeight;

    let next: CascadeFlowState;
    if (rect.top >= rootRect.bottom - H * 0.04) {
      next = 'below';
    } else if (rect.top >= rootRect.bottom - H * 0.24 && rect.bottom > rootRect.bottom) {
      next = 'peek-below';
    } else if (rect.bottom <= rootRect.top + H * 0.06) {
      next = 'above';
    } else if (rect.bottom <= rootRect.top + H * 0.28 && rect.top < rootRect.top) {
      next = 'peek-above';
    } else {
      next = 'center';
    }

    setFlow((prev) => (prev === next ? prev : next));
  }, [scrollRootRef]);

  useEffect(() => {
    const root = scrollRootRef.current;
    if (!root) {
      setFlow('center');
      return;
    }

    let rafId: number | null = null;
    const scheduleEval = () => {
      if (rafId !== null) return;
      rafId = window.requestAnimationFrame(() => {
        rafId = null;
        evaluatePosition();
      });
    };

    const initialTimer = window.setTimeout(evaluatePosition, isFirst ? 80 : 120);
    root.addEventListener('scroll', scheduleEval, { passive: true });
    window.addEventListener('resize', scheduleEval, { passive: true });

    return () => {
      window.clearTimeout(initialTimer);
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      root.removeEventListener('scroll', scheduleEval);
      window.removeEventListener('resize', scheduleEval);
    };
  }, [evaluatePosition, isFirst, scrollRootRef]);

  return (
    <div
      ref={setRefs}
      data-flow={flow}
      className={`cascade-section w-full ${
        isFirst ? 'pt-14 pb-10 sm:pt-16 sm:pb-12' : 'py-10 sm:py-14'
      } min-h-[80dvh] flex flex-col justify-center`}
    >
      {children}
    </div>
  );
};
