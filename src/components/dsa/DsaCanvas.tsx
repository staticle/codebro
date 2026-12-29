/** The single DSA scene renderer: scales the stage and draws one snapshot.
 *  The stage pans by drag (touch, mouse or pen) and pinch-zooms on touch. */
import type { DsaObject } from '../../dsa/types';
import { SceneObjects, Stage } from './scene';

export function DsaCanvas({ objects }: { objects: DsaObject[] }) {
  return (
    <Stage>
      <SceneObjects objects={objects} />
    </Stage>
  );
}