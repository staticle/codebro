/**
 * Workaround for decoding the stopped-mode mailbox.
 *
 * `MailboxReader` in `../worker/control.ts` decodes its JSON request straight
 * from a view over the `SharedArrayBuffer` the page writes into, and
 * `TextDecoder` rejects views whose buffer is shared ("The provided
 * ArrayBufferView value must not be shared"). The reader is shared foundation
 * this backend may not edit, so the decoder is patched for exactly the span of
 * one stop: a shared view is copied into a regular buffer before decoding.
 * Nothing else in the worker decodes a shared view, and the patch is restored
 * when `host.stopped` returns.
 */
export function withSharedMailboxDecoding<T>(run: () => T): T {
  const prototype = TextDecoder.prototype;
  const original = prototype.decode;
  prototype.decode = function (
    this: TextDecoder,
    input?: AllowSharedBufferSource,
    options?: TextDecodeOptions,
  ): string {
    if (input && ArrayBuffer.isView(input) && input.buffer instanceof SharedArrayBuffer) {
      const view = new Uint8Array(input.buffer, input.byteOffset, input.byteLength);
      const copy = new Uint8Array(view.byteLength);
      copy.set(view);
      return original.call(this, copy, options);
    }
    return original.call(this, input, options);
  };
  try {
    return run();
  } finally {
    prototype.decode = original;
  }
}
