import { Box } from '@mui/material';
import { Fragment, useLayoutEffect, useRef, useState, type ReactNode } from 'react';

interface VirtualListProps<T> {
  items: T[];
  /** Pinned height of one row, in pixels. */
  rowHeight: number;
  /** Rows rendered beyond the viewport, so fast scrolling does not show blanks. */
  overscan?: number;
  /** Scrolls this item into view when it changes; -1 keeps the current scroll. */
  activeIndex?: number;
  rowKey(item: T): string | number;
  renderRow(item: T, index: number): ReactNode;
  empty?: ReactNode;
}

/** Rows rendered while the list's viewport height is still unknown. */
const UNMEASURED_ROWS = 24;

/** A windowed list: only the rows around the viewport are mounted. */
export default function VirtualList<T>({
  items,
  rowHeight,
  overscan = 8,
  activeIndex = -1,
  rowKey,
  renderRow,
  empty,
}: VirtualListProps<T>) {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const [scrollTop, setScrollTop] = useState(0);
  const [height, setHeight] = useState(0);

  // Measure before paint: the first commit renders a fixed window of rows, not
  // every row, and the layout effect below corrects the window in the same
  // commit once the viewport height is known.
  useLayoutEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    setHeight(host.clientHeight);
    const observer = new ResizeObserver(() => setHeight(host.clientHeight));
    observer.observe(host);
    return () => observer.disconnect();
  }, []);

  // Open on the active row rather than at the top of thousands of rows; a
  // filtered list with no active row starts over from the top.
  useLayoutEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    if (activeIndex < 0) {
      host.scrollTop = 0;
      setScrollTop(0);
      return;
    }
    host.scrollTop = Math.max(
      0,
      activeIndex * rowHeight - host.clientHeight / 2 + rowHeight / 2,
    );
  }, [activeIndex, rowHeight, items]);

  const start = Math.max(0, Math.floor(scrollTop / rowHeight) - overscan);
  // Until the host is measured the list renders a fixed window: the prerendered
  // page and the first client frame must agree on the rows (hydration), and
  // the measuring layout effect corrects the window before paint.
  const visible = height ? Math.ceil(height / rowHeight) + overscan * 2 : UNMEASURED_ROWS;
  const end = Math.min(items.length, start + visible);
  return (
    <Box
      ref={hostRef}
      onScroll={(event) => setScrollTop(event.currentTarget.scrollTop)}
      sx={{ flex: 1, minHeight: 0, overflowY: 'auto' }}
    >
      {items.length === 0
        ? empty
        : (
            <>
              <Box sx={{ height: start * rowHeight }} />
              {items.slice(start, end).map((item, offset) => (
                <Fragment key={rowKey(item)}>{renderRow(item, start + offset)}</Fragment>
              ))}
              <Box sx={{ height: (items.length - end) * rowHeight }} />
            </>
          )}
    </Box>
  );
}
