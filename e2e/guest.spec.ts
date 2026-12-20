import { existsSync } from 'node:fs';
import { test, expect, openHarness } from './fixtures';

const FAT_IMAGE = 'public/vm/debian-fat.ext4';

/**
 * The guest boots in the harness page and runs a command. This is the base
 * every other spec builds on: if the VM cannot start in the test browser,
 * nothing else is meaningful.
 */
test('boots the guest and runs a command', async ({ workerPage: page }) => {
  await openHarness(page);

  const support = (await page.evaluate(() => window.e2e.support())) as {
    ok: boolean;
    jspi: boolean;
    problems: string[];
  };
  expect(support.problems).toEqual([]);
  expect(support.ok).toBe(true);

  const boot = await page.evaluate(() => window.e2e.boot());
  console.log(`boot: ${Math.round(boot.ms)}ms worker=${boot.worker}`);
  for (const stage of boot.timeline) {
    if (stage.stage !== 'download') console.log(`  ${stage.stage} @${Math.round(stage.at)}ms ${stage.detail ?? ''}`);
  }
  expect(boot.worker).toBe(true);

  const echo = await page.evaluate(() => window.e2e.exec('echo', ['hello-from-guest']));
  expect(echo.exitCode).toBe(0);
  expect(echo.stdout.trim()).toBe('hello-from-guest');
  console.log(`echo: ${Math.round(echo.ms)}ms`);
});

/**
 * When the fat image is built, the e2e config boots it by default. Its marker
 * is the build's proof that the root already carries every adapter and
 * language-server package, so a passing suite did not install anything from
 * the apt mirror. An explicit CODEBRO_E2E_DISTRO opts out.
 */
const fatSelected = !process.env.CODEBRO_E2E_DISTRO && existsSync(FAT_IMAGE);

if (fatSelected) {
  test('boots the preinstalled fat image', async ({ workerPage: page }) => {
    await openHarness(page);
    await page.evaluate(() => window.e2e.boot());
    const marker = await page.evaluate(() =>
      window.e2e.exec('sh', ['-c', 'cat /etc/codebro-fat-image 2>/dev/null || true']),
    );
    expect(marker.stdout.trim(), 'the guest did not boot the fat image').not.toBe('');
  });
}
