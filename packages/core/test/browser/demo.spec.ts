import { expect, test } from '@playwright/test';

for (const width of [1100, 320]) {
  test(`static demo pages render and link to each other at ${width}px`, async ({
    page,
  }, testInfo) => {
    await page.setViewportSize({ width, height: 880 });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    const checkPage = async (name: string, count: number) => {
      await expect(page.locator('flow-diagram svg[data-ready]')).toHaveCount(count);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
        width,
      );
      await page.screenshot({
        path: testInfo.outputPath(`demo-${name}-${width}px.png`),
        fullPage: true,
      });
    };

    await page.goto('/examples/demo/');
    await checkPage('home', 1);
    await expect(page.locator('pre code')).toContainText('<flow-node name="client">');
    await page.getByRole('button', { name: /^再生/ }).click();
    await page.getByRole('button', { name: /^一時停止/ }).click();
    await expect(page.getByRole('button', { name: /^再生/ })).toBeVisible();

    await page.getByRole('link', { name: /グループと判断フロー/ }).click();
    await checkPage('grouped', 3);
    await page.locator('#decision summary').click();
    await expect(page.locator('#decision code')).toContainText('shape="decision"');

    await page.getByRole('link', { name: 'カスタマイズ例' }).click();
    await checkPage('examples', 3);
    await page.getByRole('link', { name: /シンプルな図に戻る/ }).click();
    await page.getByRole('link', { name: /JSONから図を作る/ }).click();
    await checkPage('data', 1);
    await expect(page.locator('flow-node')).toHaveText(['クライアント', 'サーバー']);
  });
}
