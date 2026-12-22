import { type RefObject, useEffect, useState } from "react";

/** Works out which fixed-height rows are visible, plus a few either side for fast scrolling. */
export function useWindow(box: RefObject<HTMLElement | null>, count: number, rowHeight: number) {
  const [view, setView] = useState({ top: 0, height: 560 });

  useEffect(() => {
    const element = box.current;
    if (!element) return;
    const measure = () => setView({ top: element.scrollTop, height: element.clientHeight });
    measure();
    element.addEventListener("scroll", measure, { passive: true });
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => {
      element.removeEventListener("scroll", measure);
      observer.disconnect();
    };
  }, [box]);

  const spare = 6;
  const visible = Math.ceil(view.height / rowHeight);
  const start = Math.max(0, Math.min(Math.floor(view.top / rowHeight), count - visible) - spare);
  const end = Math.min(count, start + visible + spare * 2);
  return { start, end, before: start * rowHeight, after: (count - end) * rowHeight };
}
