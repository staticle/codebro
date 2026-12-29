/**
 * The shared DSA drawing surface.
 *
 * Every scene is authored in a fixed logical stage (see `STAGE_W/H`) and scaled
 * to fit the container, so generators never think about viewport size. Objects
 * are keyed by id and animated purely with CSS transitions on position, size
 * and colour: stepping the timeline re-renders the same keyed elements at new
 * coordinates and the browser tweens between them, which is how the reference
 * visualisers' tween engine is replaced without adding a dependency.
 */
import { Box } from '@mui/material';
import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent, type ReactNode, type TouchEvent } from 'react';
import { STAGE_H, STAGE_W } from '../../dsa/steps';
import type { DsaHighlight, DsaObject } from '../../dsa/types';
import { colors } from '../../theme';

const HIGHLIGHT_STROKE: Record<Exclude<DsaHighlight, null>, string> = {
  accent: colors.accent,
  green: colors.green,
  red: colors.hard,
  gold: colors.medium,
  purple: colors.purple,
};

const HIGHLIGHT_FILL: Record<Exclude<DsaHighlight, null>, string> = {
  accent: colors.blueTint,
  green: colors.greenTint,
  red: colors.redTint,
  gold: 'rgba(253, 214, 99, 0.22)',
  purple: 'rgba(215, 174, 251, 0.22)',
};

export function highlightStroke(highlight: DsaHighlight | undefined): string | undefined {
  return highlight ? HIGHLIGHT_STROKE[highlight] : undefined;
}

const MIN_ZOOM = 0.5;
const MAX_ZOOM = 8;

/** The user-controlled part of the stage transform. */
interface GestureView {
  zoom: number;
  x: number;
  y: number;
}

/** Zoom around the pinch midpoint, keeping the world point under it fixed. */
function pinchView(current: GestureView, growth: number, midpoint: { x: number; y: number }, centerX: number, centerY: number): GestureView {
  const zoom = Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, current.zoom * growth));
  const ratio = zoom / current.zoom;
  return {
    zoom,
    x: midpoint.x - centerX - ratio * (midpoint.x - centerX - current.x),
    y: midpoint.y - centerY - ratio * (midpoint.y - centerY - current.y),
  };
}

/** Touch bookkeeping for one gesture: live points, previous pinch geometry. */
interface GestureState {
  points: Map<number, { x: number; y: number }>;
  distance: number;
  lastTap: number;
  /** True once the gesture panned or zoomed: it is not a tap candidate. */
  moved: boolean;
  multi: boolean;
}

/**
 * Scales the logical stage to fit, centred, without distortion.
 *
 * One finger pans the fitted stage and two fingers pinch-zoom it around their
 * midpoint; a mouse or pen drag pans it too, and a double tap or double click
 * resets the view. The gesture transform composes on top of the fit scale.
 */
export function Stage({ children }: { children: ReactNode }) {
  const host = useRef<HTMLDivElement | null>(null);
  const [fit, setFit] = useState(1);
  const [view, setView] = useState({ zoom: 1, x: 0, y: 0 });
  const gesture = useRef<GestureState | null>(null);
  // Mouse/pen drag bookkeeping: the last drag position, null when not dragging.
  const drag = useRef<{ x: number; y: number } | null>(null);
  const [dragging, setDragging] = useState(false);
  useEffect(() => {
    const element = host.current;
    if (!element) return undefined;
    const measure = () => setFit(Math.min(element.clientWidth / STAGE_W, element.clientHeight / STAGE_H));
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  const pinchDistance = (points: GestureState['points']): number => {
    const [first, second] = [...points.values()];
    return Math.hypot(first.x - second.x, first.y - second.y);
  };
  const pinchMidpoint = (points: GestureState['points']): { x: number; y: number } => {
    const [first, second] = [...points.values()];
    return { x: (first.x + second.x) / 2, y: (first.y + second.y) / 2 };
  };

  /** Record the live touch positions in host-local coordinates. */
  const trackTouches = (event: TouchEvent<HTMLDivElement>, state: GestureState) => {
    const hostBox = host.current?.getBoundingClientRect();
    for (const touch of Array.from(event.touches)) {
      state.points.set(touch.identifier, { x: touch.clientX - (hostBox?.left ?? 0), y: touch.clientY - (hostBox?.top ?? 0) });
    }
  };

  const onTouchStart = (event: TouchEvent<HTMLDivElement>) => {
    const state = gesture.current ?? { points: new Map(), distance: 0, lastTap: 0, moved: false, multi: false };
    gesture.current = state;
    if (!state.points.size) {
      state.moved = false;
      state.multi = false;
    }
    trackTouches(event, state);
    state.distance = state.points.size >= 2 ? pinchDistance(state.points) : 0;
    if (state.points.size >= 2) state.multi = true;
  };

  /** Two fingers: zoom around their midpoint. */
  const applyPinch = (state: GestureState) => {
    state.multi = true;
    const distance = pinchDistance(state.points);
    if (state.distance > 0 && distance > 0) {
      // Snapshot the growth now: the updater runs after the event batch, by
      // which time touchend may already have zeroed `state.distance`.
      const growth = distance / state.distance;
      const midpoint = pinchMidpoint(state.points);
      const element = host.current;
      setView((current) => pinchView(current, growth, midpoint, (element?.clientWidth ?? 0) / 2, (element?.clientHeight ?? 0) / 2));
    }
    state.distance = distance;
  };

  /** One finger: pan by that point's movement delta since the last event. */
  const applyPan = (state: GestureState, before: GestureState['points'], event: TouchEvent<HTMLDivElement>) => {
    const touch = event.changedTouches[0];
    const previous = touch ? before.get(touch.identifier) : undefined;
    const current = touch ? state.points.get(touch.identifier) : undefined;
    if (!previous || !current) return;
    const dx = current.x - previous.x;
    const dy = current.y - previous.y;
    if (dx || dy) {
      state.moved = true;
      setView((view) => ({ ...view, x: view.x + dx, y: view.y + dy }));
    }
  };

  const onTouchMove = (event: TouchEvent<HTMLDivElement>) => {
    const state = gesture.current;
    if (!state || !state.points.size) return;
    const before = new Map(state.points);
    trackTouches(event, state);
    if (state.points.size >= 2) applyPinch(state);
    else applyPan(state, before, event);
  };

  const onTouchEnd = (event: TouchEvent<HTMLDivElement>) => {
    const state = gesture.current;
    if (!state) return;
    for (const touch of Array.from(event.changedTouches)) state.points.delete(touch.identifier);
    if (state.points.size < 2) state.distance = 0;
    const lifted = event.changedTouches.length === 1;
    if (!state.points.size && lifted && !state.moved && !state.multi) {
      const now = Date.now();
      if (now - state.lastTap < 300) setView({ zoom: 1, x: 0, y: 0 });
      state.lastTap = now;
    }
  };

  // Mouse and pen pan: pointer events filtered away from touch, which the
  // touch handlers above own. Capture keeps the drag alive outside the host.
  const onPointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (event.pointerType === 'touch' || event.button !== 0) return;
    drag.current = { x: event.clientX, y: event.clientY };
    event.currentTarget.setPointerCapture(event.pointerId);
    setDragging(true);
  };

  const onPointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    const from = drag.current;
    if (!from || event.pointerType === 'touch') return;
    const dx = event.clientX - from.x;
    const dy = event.clientY - from.y;
    drag.current = { x: event.clientX, y: event.clientY };
    if (dx || dy) setView((view) => ({ ...view, x: view.x + dx, y: view.y + dy }));
  };

  const onPointerUp = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (event.pointerType === 'touch') return;
    drag.current = null;
    setDragging(false);
  };

  const scale = fit * view.zoom;
  return (
    <Box
      ref={host}
      data-dsa-stage
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
      onDoubleClick={() => setView({ zoom: 1, x: 0, y: 0 })}
      onTouchStart={onTouchStart}
      onTouchMove={onTouchMove}
      onTouchEnd={onTouchEnd}
      sx={{
        position: 'relative',
        width: '100%',
        height: '100%',
        overflow: 'hidden',
        touchAction: 'none',
        cursor: dragging ? 'grabbing' : 'grab',
        userSelect: 'none',
      }}
    >
      <Box
        sx={{
          position: 'absolute',
          left: '50%',
          top: '50%',
          width: STAGE_W,
          height: STAGE_H,
          transform: `translate(calc(-50% + ${view.x}px), calc(-50% + ${view.y}px)) scale(${scale})`,
        }}
      >
        {children}
      </Box>
    </Box>
  );
}

const TRANSITION = 'left 240ms ease, top 240ms ease, width 240ms ease, height 240ms ease, transform 240ms ease, background-color 240ms ease, border-color 240ms ease, opacity 240ms ease';

/** An edge: a 2px bar rotated from (x,y) to (x2,y2). */
function LineView({ object, stroke }: { object: DsaObject; stroke: string }) {
  const dx = (object.x2 ?? object.x) - object.x;
  const dy = (object.y2 ?? object.y) - object.y;
  return (
    <Box
      sx={{
        position: 'absolute',
        left: object.x,
        top: object.y,
        width: Math.hypot(dx, dy),
        height: 2,
        backgroundColor: stroke,
        transformOrigin: '0 50%',
        transform: `rotate(${(Math.atan2(dy, dx) * 180) / Math.PI}deg)`,
        transition: TRANSITION,
      }}
    />
  );
}

/** A free-floating caption. */
function TextView({ object, color }: { object: DsaObject; color: string }) {
  return (
    <Box
      sx={{
        position: 'absolute',
        left: object.x,
        top: object.y,
        width: object.w,
        height: object.h,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontSize: 13,
        color,
        fontFamily: '"Cascadia Code", monospace',
        transition: TRANSITION,
      }}
    >
      {object.label}
    </Box>
  );
}

/** A labelled cell: rect (x/y = top-left) or circle (x/y = centre). */
function CellView({ object, stroke, fill, labelColor }: { object: DsaObject; stroke: string; fill: string; labelColor: string }) {
  // A circle's x/y is its centre (every generator passes a layout point that
  // edges terminate on); a rect's is its top-left. Offset so both land right.
  const isCircle = object.kind === 'circle';
  return (
    <Box
      data-kind={object.kind}
      sx={{
        position: 'absolute',
        left: isCircle ? object.x - object.w / 2 : object.x,
        top: isCircle ? object.y - object.h / 2 : object.y,
        width: object.w,
        height: object.h,
        borderRadius: isCircle ? '50%' : '6px',
        border: `1px solid ${stroke}`,
        backgroundColor: fill,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontSize: 12.5,
        fontFamily: '"Cascadia Code", monospace',
        color: labelColor,
        transition: TRANSITION,
      }}
    >
      {object.label}
    </Box>
  );
}

/** One scene object: a rect/circle cell, a text label, or an edge bar. */
export function ObjectView({ object }: { object: DsaObject }) {
  const stroke = highlightStroke(object.highlight) ?? object.stroke ?? colors.border;
  if (object.kind === 'line') return <LineView object={object} stroke={stroke} />;
  if (object.kind === 'text') return <TextView object={object} color={highlightStroke(object.highlight) ?? colors.text} />;
  const fill = object.highlight ? HIGHLIGHT_FILL[object.highlight] : (object.fill ?? colors.panelAlt);
  return <CellView object={object} stroke={stroke} fill={fill} labelColor={highlightStroke(object.highlight) ?? colors.text} />;
}

/** Draws a scene; `edges` puts line objects behind the nodes. */
export function SceneObjects({ objects }: { objects: DsaObject[] }) {
  const lines = objects.filter((object) => object.kind === 'line');
  const rest = objects.filter((object) => object.kind !== 'line');
  return (
    <>
      {lines.map((object) => (
        <ObjectView key={object.id} object={object} />
      ))}
      {rest.map((object) => (
        <ObjectView key={object.id} object={object} />
      ))}
    </>
  );
}