import React, { useCallback, useEffect, useRef } from 'react';

export type CascadeFlowState = 'below' | 'peek-below' | 'center' | 'peek-above' | 'above';

interface CascadeSectionProps {
  index: number;
  isFirst: boolean;
  scrollRootRef: React.RefObject<HTMLDivElement | null>;
  registerSectionRef: (index: number, el: HTMLDivElement | null) => void;
  children: React.ReactNode;
}

function collectFlowTargets(container: HTMLElement): HTMLElement[] {
  const section = container.querySelector('section');
  if (!section) return [container];

  const targets: HTMLElement[] = [];
  for (const child of Array.from(section.children)) {
    if (!(child instanceof HTMLElement)) continue;
    if (child.classList.contains('grid')) {
      for (const gridItem of Array.from(child.children)) {
        if (gridItem instanceof HTMLElement) targets.push(gridItem);
      }
    } else if (
      !child.classList.contains('editorial-sheet') &&
      child.children.length > 1 &&
      child.querySelector('.editorial-sheet')
    ) {
      // Step inside wrapper blocks (e.g. Tanda Kasih wrapper containing header + tabs + card)
      for (const sub of Array.from(child.children)) {
        if (sub instanceof HTMLElement) targets.push(sub);
      }
    } else {
      targets.push(child);
    }
  }

  return targets.length > 0 ? targets : [container];
}

function computeFlowState(
  rect: DOMRect,
  rootRect: DOMRect,
  H: number
): CascadeFlowState {
  // Bottom boundary checks (entering / leaving bottom edge)
  if (rect.top >= rootRect.bottom - H * 0.03) {
    return 'below';
  }
  if (rect.top >= rootRect.bottom - H * 0.2 && rect.bottom > rootRect.bottom - H * 0.03) {
    return 'peek-below';
  }

  // Top boundary checks (smooth exit BEFORE the block slams into the top gold border)
  if (rect.bottom <= rootRect.top + H * 0.16) {
    return 'above';
  }
  if (rect.top < rootRect.top + H * 0.04 && rect.bottom <= rootRect.top + H * 0.44) {
    return 'peek-above';
  }

  return 'center';
}

export const CascadeSection: React.FC<CascadeSectionProps> = ({
  index,
  isFirst,
  scrollRootRef,
  registerSectionRef,
  children,
}) => {
  const localRef = useRef<HTMLDivElement | null>(null);

  const setRefs = (el: HTMLDivElement | null) => {
    localRef.current = el;
    registerSectionRef(index, el);
  };

  const evaluateTargets = useCallback(() => {
    const container = localRef.current;
    const root = scrollRootRef.current;
    if (!container || !root) return;

    const rootRect = root.getBoundingClientRect();
    const H = rootRect.height || window.innerHeight;
    const targets = collectFlowTargets(container);

    targets.forEach((el, idx) => {
      el.classList.add('cascade-flow-item');
      el.style.setProperty('--cascade-stagger', `${(idx % 5) * 90}ms`);
      const rect = el.getBoundingClientRect();
      const next = computeFlowState(rect, rootRect, H);
      if (el.dataset.flow !== next) {
        el.dataset.flow = next;
      }
    });
  }, [scrollRootRef]);

  useEffect(() => {
    const container = localRef.current;
    const root = scrollRootRef.current;
    if (!container || !root) return;

    // Seed initial pre-entrance state so first reveal & below sections enter cleanly
    const initialTargets = collectFlowTargets(container);
    initialTargets.forEach((el, idx) => {
      el.classList.add('cascade-flow-item');
      el.style.setProperty('--cascade-stagger', `${(idx % 5) * 90}ms`);
      el.dataset.flow = isFirst ? 'peek-below' : 'below';
    });

    let rafId: number | null = null;
    const scheduleEval = () => {
      if (rafId !== null) return;
      rafId = window.requestAnimationFrame(() => {
        rafId = null;
        evaluateTargets();
      });
    };

    const initTimer = window.setTimeout(evaluateTargets, isFirst ? 70 : 120);
    root.addEventListener('scroll', scheduleEval, { passive: true });
    window.addEventListener('resize', scheduleEval, { passive: true });

    return () => {
      window.clearTimeout(initTimer);
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      root.removeEventListener('scroll', scheduleEval);
      window.removeEventListener('resize', scheduleEval);
    };
  }, [evaluateTargets, isFirst, scrollRootRef]);

  return (
    <div
      ref={setRefs}
      className={`w-full ${
        isFirst ? 'pt-7 pb-10 sm:pt-8 sm:pb-12' : 'py-10 sm:py-14'
      } min-h-[78dvh] flex flex-col justify-center`}
    >
      {children}
    </div>
  );
};
