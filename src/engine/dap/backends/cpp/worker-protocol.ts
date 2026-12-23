/**
 * Messages between the C++ debug session (inside the adapter worker) and the
 * two nested workers it owns: the LLDB wasm adapter and the WAMR debug target.
 *
 * Adapted from `@wasm-idle/llvm-core` 1.8.0 (`dist/debug/src/worker/*.js` and
 * `dist/debug/src/types.d.ts`), reduced to the `shared-ring-v1` transport
 * codebro uses. See README.md for provenance.
 */
import type { SharedByteQueueDescriptor } from './ring';

/** Runtime asset bytes for one runtime, transferred to its worker as ArrayBuffers. */
export interface DebugRuntimeAssetBytes {
  js: ArrayBuffer;
  wasm: ArrayBuffer;
  worker: ArrayBuffer;
}

export interface DebugSourceFile {
  path: string;
  content: string;
}

interface InitializeLldbMessage {
  type: 'initialize-lldb';
  generation: string;
  module: Uint8Array;
  sources: DebugSourceFile[];
  dapInput: SharedByteQueueDescriptor;
  dapOutput: SharedByteQueueDescriptor;
  rspInput: SharedByteQueueDescriptor;
  rspOutput: SharedByteQueueDescriptor;
  assets: DebugRuntimeAssetBytes;
}

export interface InitializeTargetMessage {
  type: 'initialize-target';
  generation: string;
  module: Uint8Array;
  args: string[];
  env: Record<string, string>;
  cwd: string;
  workspaceFiles: DebugSourceFile[];
  rspInput: SharedByteQueueDescriptor;
  rspOutput: SharedByteQueueDescriptor;
  stdin: SharedByteQueueDescriptor;
  stdout: SharedByteQueueDescriptor;
  stderr: SharedByteQueueDescriptor;
  assets: DebugRuntimeAssetBytes;
}

interface DisposeWorkerMessage {
  type: 'dispose';
  generation: string;
}

export type LldbWorkerInbound = InitializeLldbMessage | DisposeWorkerMessage;
export type TargetWorkerInbound = InitializeTargetMessage | DisposeWorkerMessage;
