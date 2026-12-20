/**
 * Shared JVM debugger setup for the JDI-based DAP adapter.
 *
 * `JvmDap.java` is language-neutral: it launches a main class and debugs it
 * with the Java Debug Interface, which every JDK ships. Java, Kotlin and Scala
 * only differ in how the guest compiles their source and which main class the
 * adapter starts, so those bits stay in the calling adapter spec.
 *
 * The adapter classes live on the guest's persistent data disk: compiling a
 * thousand-line Java adapter on every debug session would be slow, so the
 * prepare step only recompiles when the embedded source changed.
 */
import jvmDapSource from './JvmDap.java?raw';
import type { DebugAdapterSpec } from '../../debug';

/** Compiled classes of the user's solution, rebuilt for every session. */
export const JVM_CLASSES = '/work/.codebro/classes';

/** Adapter source and classes; `$HOME` on the guest is /home/user and persists. */
const JVM_DAP_DIR = '/home/user/.codebro/jvm-dap';
const JVM_DAP_CLASSES = `${JVM_DAP_DIR}/classes`;

/**
 * The adapter evaluates expressions with the parser jdb uses, which lives in
 * an internal package of the JDK's jdk.jdi module; both javac and java need the
 * export.
 */
const JVM_DAP_EXPORTS = 'jdk.jdi/com.sun.tools.example.debug.expr=ALL-UNNAMED';

/** The language-specific build step that produces classes in JVM_CLASSES. */
export interface JvmCompileStep {
  program: string;
  args: string[];
  env?: Record<string, string>;
}

/** Quotes one shell word; the prepare script runs under `sh -c`. */
function shellQuote(word: string): string {
  return `'${word.replace(/'/g, `'\\''`)}'`;
}

/**
 * Prepare step for a JVM language: write the adapter source, compile it when
 * it changed, then rebuild the solution classes with the language's compiler.
 */
function jvmPrepare(compile: JvmCompileStep) {
  const incoming = `${JVM_DAP_DIR}/JvmDap.java.new`;
  const source = `${JVM_DAP_DIR}/JvmDap.java`;
  const script = [
    'set -e',
    `mkdir -p ${shellQuote(JVM_CLASSES)} ${shellQuote(JVM_DAP_DIR)} ${shellQuote(JVM_DAP_CLASSES)}`,
    `cat > ${shellQuote(incoming)}`,
    `if ! cmp -s ${shellQuote(incoming)} ${shellQuote(source)} || [ ! -f ${shellQuote(`${JVM_DAP_CLASSES}/JvmDap.class`)} ]; then`,
    `  mv ${shellQuote(incoming)} ${shellQuote(source)}`,
    `  javac --add-exports ${shellQuote(JVM_DAP_EXPORTS)} -d ${shellQuote(JVM_DAP_CLASSES)} ${shellQuote(source)}`,
    'fi',
    `rm -rf ${shellQuote(JVM_CLASSES)}`,
    `mkdir -p ${shellQuote(JVM_CLASSES)}`,
    [compile.program, ...compile.args].map(shellQuote).join(' '),
  ].join('\n');
  return {
    command: 'sh',
    args: ['-c', script],
    input: jvmDapSource,
    ...(compile.env ? { env: compile.env } : {}),
  };
}

/** A debug adapter spec backed by the shared JDI adapter. */
export function jvmDebugAdapter(options: {
  /** Debian packages providing the JDK and the language compiler. */
  packages: string[];
  /** Compiles a source file in /work into JVM_CLASSES. */
  compile(file: string): JvmCompileStep;
  /** Entry class the adapter launches, e.g. `Solution`, or a per-file resolver. */
  mainClass: string | ((file: string) => string);
  /** Class path the adapter launches; defaults to JVM_CLASSES. */
  classPath?: string;
}): DebugAdapterSpec {
  return {
    packages: options.packages,
    command: 'java',
    args: ['--add-exports', JVM_DAP_EXPORTS, '-cp', JVM_DAP_CLASSES, 'JvmDap'],
    prepare: (file) => jvmPrepare(options.compile(file)),
    launch: (file) => ({
      mainClass: typeof options.mainClass === 'function' ? options.mainClass(file) : options.mainClass,
      classpath: options.classPath ?? JVM_CLASSES,
      cwd: '/work',
      program: file,
    }),
  };
}
