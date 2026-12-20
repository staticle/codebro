/**
 * Errors that mean the browser cannot host the guest at all, kept out of
 * `kernel.ts` so modules that only classify failures do not load the kernel.
 */

export class VmSupportError extends Error {
  constructor(problems: string[]) {
    super(
      `This browser cannot run the Linux VM: ${problems.join(' ') || 'JSPI or WebAssembly is unavailable.'} ` +
        'Chrome/Edge 137+, Firefox 153+ or Safari 27+ are supported.',
    );
    this.name = 'VmSupportError';
  }
}
