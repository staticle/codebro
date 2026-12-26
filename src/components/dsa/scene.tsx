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
import { useEffect, useRef, useState, type ReactNode } from 'react';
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

/** Scales the logical stage to fit, centred, without distortion. */
export function Stage({ children }: { children: ReactNode }) {
  const host = useRef<HTMLDivElement | null>(null);
  const [scale, setScale] = useState(1);
  useEffect(() => {
    const element = host.current;
    if (!element) return undefined;
    const measure = () => setScale(Math.min(element.clientWidth / STAGE_W, element.clientHeight / STAGE_H));
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, []);
  return (
    <Box ref={host} sx={{ position: 'relative', width: '100%', height: '100%', overflow: 'hidden' }}>
      <Box
        sx={{
          position: 'absolute',
          left: '50%',
          top: '50%',
          width: STAGE_W,
          height: STAGE_H,
          transform: `translate(-50%, -50%) scale(${scale})`,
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