/** The single DSA scene renderer: scales the stage and draws one snapshot.
 *  `gestures` turns on mobile pan/pinch-zoom of the fitted stage. */
import type { DsaObject } from '../../dsa/types';
import { SceneObjects, Stage } from './scene';

export function DsaCanvas({ objects, gestures }: { objects: DsaObject[]; gestures?: boolean }) {
  return (
    <Stage gestures={gestures}>
      <SceneObjects objects={objects} />
    </Stage>
  );
}