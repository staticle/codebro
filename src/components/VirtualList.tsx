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

  // Measure before paint: the first commit must not render every row. Until the
  // viewport height is known the list renders no rows at all, then the layout
  // effect below turns on the window in the same commit.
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
  const visible = height ? Math.ceil(height / rowHeight) + overscan * 2 : 0;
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
