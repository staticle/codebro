/**
 * Warms the shared guest while the user works.
 *
 * The first use of the VM pays for the kernel compile, the Linux boot and the
 * guest's first command (several seconds together). Once the user interacts
 * with a problem page, doing that in the background moves the cost off the
 * first run, debug session or language server request.
 *
 * Nothing boots before an interaction: a page that is only read never pays
 * for a 2 GiB guest.
 */
// The VM engine is huge (the Vulkan shader alone is nearly 1 MiB), so it is
// imported only when an interaction actually asks for the guest: a page that
// is just read never parses or downloads it.

/** Interactions that show the user is working in the page. */
const INTENTS = ['keydown', 'pointerdown'] as const;

/**
 * Arms the background warm-up for the next interaction and returns the
 * cleanup, so leaving the page before an interaction never boots anything.
 */
export function installVmPreload(): () => void {
  let disposed = false;

  const removeListeners = (): void => {
    for (const event of INTENTS) document.removeEventListener(event, onIntent, true);
  };

  const onIntent = (): void => {
    removeListeners();
    whenIdle(() => {
      if (!disposed) void warmGuest();
    });
  };

  for (const event of INTENTS) {
    document.addEventListener(event, onIntent, { capture: true, passive: true });
  }

  return () => {
    disposed = true;
    removeListeners();
  };
}

/** Runs `task` when the page is idle; a timer where requestIdleCallback is missing. */
function whenIdle(task: () => void): void {
  const idle = globalThis.requestIdleCallback;
  if (idle) {
    idle(() => task(), { timeout: 2_000 });
  } else {
    setTimeout(task, 0);
  }
}

/** Boots the guest only where the VM is actually usable (support and assets). */
async function warmGuest(): Promise<void> {
  const [{ vmEngine }, { preloadGuest }] = await Promise.all([
    import('./index'),
    import('./kernel'),
  ]);
  if (await vmEngine.isVmAvailable()) await preloadGuest();
}
