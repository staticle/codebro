/** The single DSA scene renderer: scales the stage and draws one snapshot. */
import type { DsaObject } from '../../dsa/types';
import { SceneObjects, Stage } from './scene';

export function DsaCanvas({ objects }: { objects: DsaObject[] }) {
  return (
    <Stage>
      <SceneObjects objects={objects} />
    </Stage>
  );
}