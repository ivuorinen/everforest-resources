import fs from 'node:fs';
import { expect, test } from '@playwright/test';
import { getColors, variants } from '../scripts/themes.mjs';

const demo = '/docs/examples/web-demo.html';

/** Converts #rrggbb to the notation of computed styles. */
function toRgb(hex) {
  const [red, green, blue] = hex.match(/[0-9a-f]{2}/g).map(part => Number.parseInt(part, 16));
  return `rgb(${red}, ${green}, ${blue})`;
}

/** Returns the contrast ratio of WCAG 2.2 for two colors in rgb() notation. */
function contrast(...colors) {
  const [dark, light] = colors
    .map(color => {
      const [red, green, blue] = color.match(/\d+/g).map(value => {
        const channel = Number(value) / 255;
        return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
      });
      return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
    })
    .sort((a, b) => a - b);
  return (light + 0.05) / (dark + 0.05);
}

const css = (locator, property) =>
  locator.evaluate((element, name) => getComputedStyle(element).getPropertyValue(name), property);

/** Replaces the clipboard, which some browsers only offer after a prompt. */
async function stubClipboard(page, writeText) {
  await page.addInitScript(`
    Object.defineProperty(navigator, 'clipboard', { value: { writeText: ${writeText} } });
  `);
  await page.goto(demo);
}

test.beforeEach(async ({ page }) => {
  await page.goto(demo);
});

for (const variant of variants) {
  test(`the ${variant} button applies the colors of the palette`, async ({ page }) => {
    const colors = getColors(variant);
    const button = page.locator(`[data-theme="${variant}"]`);
    await button.click();
    await expect(page.locator('body')).toHaveCSS('background-color', toRgb(colors.bg));
    await expect(page.locator('body')).toHaveCSS('color', toRgb(colors.fg));
    await expect(page.locator('h1')).toHaveCSS('color', toRgb(colors.green));
    await expect(button).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator('[aria-pressed="true"]')).toHaveCount(1);
  });

  test(`body text is readable in ${variant}`, async ({ page }) => {
    const { bg } = getColors(variant);
    await page.locator(`[data-theme="${variant}"]`).click();
    const body = page.locator('body');
    await expect(body).toHaveCSS('background-color', toRgb(bg));
    expect(contrast(await css(body, 'color'), toRgb(bg))).toBeGreaterThanOrEqual(4.5);
  });
}

test('starts with dark-medium selected', async ({ page }) => {
  await expect(page).toHaveTitle('Everforest Web Demo');
  await expect(page.locator('[data-theme]')).toHaveCount(variants.length);
  await expect(page.locator('[aria-pressed="true"]')).toHaveText('Dark Medium');
});

for (const [type, name] of [
  ['info', 'bg_blue'],
  ['success', 'bg_green'],
  ['warning', 'bg_yellow'],
  ['error', 'bg_red'],
]) {
  test(`the ${type} alert is tinted and readable`, async ({ page }) => {
    const alert = page.locator(`.everforest-alert.${type}`);
    const background = toRgb(getColors('dark-medium')[name]);
    await expect(alert).toHaveCSS('background-color', background);
    expect(contrast(await css(alert, 'color'), background)).toBeGreaterThanOrEqual(4.5);
  });
}

test('every button is readable, also when it is a link', async ({ page }) => {
  const buttons = await page.locator('.everforest-button:not(.secondary)').all();
  expect(buttons.length).toBeGreaterThan(1);
  for (const button of buttons) {
    const [text, background] = [await css(button, 'color'), await css(button, 'background-color')];
    expect(contrast(text, background)).toBeGreaterThanOrEqual(4.5);
  }
});

test('the focused input has a visible outline', async ({ page }) => {
  const input = page.getByLabel('Name');
  await input.focus();
  await expect(input).toHaveCSS('outline-style', 'solid');
  await expect(input).toHaveCSS('outline-width', '2px');
  await expect(input).toHaveCSS('outline-color', toRgb(getColors('dark-medium').blue));
});

test('code keeps its line breaks and its syntax colors', async ({ page }) => {
  const code = page.locator('.everforest-code');
  const colors = getColors('dark-medium');
  await expect(code).toHaveCSS('white-space', 'pre');
  const { height } = await code.boundingBox();
  const lineHeight = Number.parseFloat(await css(code, 'line-height'));
  expect(height).toBeGreaterThan(lineHeight * 20);
  for (const [name, color] of [
    ['comment', colors.gray2],
    ['keyword', colors.red],
    ['string', colors.aqua],
    ['function', colors.green],
  ]) {
    await expect(code.locator(`.${name}`).first()).toHaveCSS('color', toRgb(color));
  }
});

test('a swatch can be copied with the keyboard, and the page says so', async ({ page }) => {
  await stubClipboard(page, 'async text => { window.copied = text; }');
  await page.getByRole('button', { name: 'aqua', exact: true }).press('Enter');
  await expect(page.getByRole('status')).toHaveText('Copied var(--everforest-aqua)');
  expect(await page.evaluate(() => window.copied)).toBe('var(--everforest-aqua)');
});

test('a refused copy is reported without an error on the page', async ({ page }) => {
  const errors = [];
  page.on('pageerror', error => errors.push(error));
  await stubClipboard(page, 'async () => { throw new Error("denied"); }');
  await page.getByRole('button', { name: 'red', exact: true }).click();
  await expect(page.getByRole('status')).toHaveText('Could not copy var(--everforest-red)');
  expect(errors).toEqual([]);
});

test('uses one column on a phone and more on a desktop', async ({ page }) => {
  const columns = async () => {
    const value = await css(page.locator('.grid').first(), 'grid-template-columns');
    return value.split(' ').length;
  };
  await page.setViewportSize({ width: 375, height: 667 });
  expect(await columns()).toBe(1);
  const width = await page.evaluate(() => document.documentElement.scrollWidth);
  expect(width).toBeLessThanOrEqual(375);
  await page.setViewportSize({ width: 1280, height: 720 });
  expect(await columns()).toBeGreaterThan(1);
});

test('everforest.css follows the preferred color scheme', async ({ page }) => {
  await page.setContent('<link rel="stylesheet" href="/web/css/everforest.css"><body>');
  for (const colorScheme of ['light', 'dark']) {
    await page.emulateMedia({ colorScheme });
    await expect
      .poll(() => css(page.locator('html'), '--everforest-bg'))
      .toBe(getColors(`${colorScheme}-medium`).bg);
  }
});

test('the stylesheets on disk hold no values that a browser would drop', () => {
  for (const variant of variants) {
    const file = new URL(`../web/css/everforest-${variant}.css`, import.meta.url);
    expect(fs.readFileSync(file, 'utf8')).not.toMatch(/var\([^)]*\)[0-9a-z]/i);
  }
});
