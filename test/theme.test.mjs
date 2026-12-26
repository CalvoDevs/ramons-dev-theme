import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { basename, join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath, pathToFileURL } from 'node:url';

const themePath = fileURLToPath(new URL('../themes/Ramons-Dev.json', import.meta.url));
const piPackageDir = process.env.PI_CODING_AGENT_PACKAGE_DIR;
const loaderPath = piPackageDir && join(piPackageDir, 'dist/modes/interactive/theme/theme.js');

function readTheme() {
  return JSON.parse(readFileSync(themePath, 'utf8'));
}

function resolveColor(theme, role) {
  const value = role.startsWith('export.') ? theme.export[role.slice(7)] : theme.colors[role];
  return theme.vars?.[value] ?? value;
}

function luminance(hex) {
  assert.match(hex, /^#[\da-f]{6}$/i);
  const channels = hex.slice(1).match(/../g).map((pair) => {
    const channel = Number.parseInt(pair, 16) / 255;
    return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * channels[0] + 0.7152 * channels[1] + 0.0722 * channels[2];
}

function contrast(a, b) {
  const first = luminance(a);
  const second = luminance(b);
  return (Math.max(first, second) + 0.05) / (Math.min(first, second) + 0.05);
}

const expectedColors = {
  'export.pageBg': '#1A1218',
  userMessageBg: '#2A1523',
  toolPendingBg: '#151316',
  toolSuccessBg: '#151316',
  border: '#563040',
  selectedBg: '#863462',
  text: '#F6EFF3',
  userMessageText: '#F6EFF3',
  customMessageText: '#F6EFF3',
  toolOutput: '#F6EFF3',
  mdLink: '#F095C8',
  accent: '#FFB1DD',
  borderAccent: '#FFB1DD',
  mdQuoteBorder: '#C96AA2',
};

const toolBackgrounds = ['toolPendingBg', 'toolSuccessBg', 'toolErrorBg'];
const messageBackgrounds = ['export.pageBg', 'export.cardBg', 'userMessageBg', 'customMessageBg'];

test('the Ramons-Dev selector matches its filename', () => {
  assert.equal(readTheme().name, basename(themePath, '.json'));
});

test('the recorded Ramons-Dev colors fill their Pi roles', () => {
  const theme = readTheme();
  const actual = Object.fromEntries(Object.keys(expectedColors).map((role) => [role, resolveColor(theme, role)]));
  assert.deepEqual(actual, expectedColors);
});

test('the regular search match fill stands out from the page and active row', () => {
  const theme = readTheme();
  const background = resolveColor(theme, 'searchMatchBg');
  const onPage = contrast(background, resolveColor(theme, 'export.pageBg'));
  assert.ok(onPage >= 3, `Search match on the page: ${onPage.toFixed(2)}:1; expected at least 3:1`);
  // Search has its own pink: the recorded accents are too light for pearl text.
  const onActiveRow = contrast(background, resolveColor(theme, 'selectedBg'));
  assert.ok(onActiveRow >= 1.5, `Search match against the active row: ${onActiveRow.toFixed(2)}:1; expected at least 1.5:1`);
});

test('the inverted current search match has a visible fill and readable text', () => {
  const theme = readTheme();
  // Pi's fullscreen renderer inverts the same two search tokens for the current match.
  const fill = resolveColor(theme, 'searchMatchText');
  const text = resolveColor(theme, 'searchMatchBg');
  const onPage = contrast(fill, resolveColor(theme, 'export.pageBg'));
  const textOnFill = contrast(text, fill);
  assert.ok(onPage >= 3, `Current search match fill on the page: ${onPage.toFixed(2)}:1; expected at least 3:1`);
  assert.ok(textOnFill >= 4.5, `Current search match text on its fill: ${textOnFill.toFixed(2)}:1; expected at least 4.5:1`);
});

test('failed tool cards have a separate dark wine background', () => {
  const theme = readTheme();
  const error = resolveColor(theme, 'toolErrorBg');
  assert.notEqual(error, resolveColor(theme, 'toolSuccessBg'));
  const [red, green, blue] = error.slice(1).match(/../g).map((part) => Number.parseInt(part, 16));
  assert.ok(red > blue && blue > green && luminance(error) < luminance('#863462'));
});

test('main text, muted text and dim text have three distinct levels', () => {
  const theme = readTheme();
  const [text, muted, dim] = ['text', 'muted', 'dim'].map((role) => resolveColor(theme, role));
  assert.ok(luminance(text) > luminance(muted) && luminance(muted) > luminance(dim));
  const separation = contrast(muted, dim);
  assert.ok(separation >= 1.3, `Muted against dim: ${separation.toFixed(2)}:1; expected at least 1.3:1`);
});

test('main text has at least 4.5:1 contrast on its theme backgrounds', () => {
  const theme = readTheme();
  const textOnBackgrounds = [
    [['text', 'muted', 'dim'], [...messageBackgrounds, 'export.infoBg', ...toolBackgrounds]],
    // Pi's session/tree selectors use muted and dim on selectedBg too. They are
    // deliberately dimmer there; forcing 4.5:1 would flatten the global text hierarchy.
    [['text'], ['selectedBg']],
    [['accent', 'success'], ['export.pageBg', 'selectedBg']],
    [['error', 'warning'], [...messageBackgrounds, 'selectedBg', ...toolBackgrounds]],
    [['thinkingText'], ['export.pageBg']],
    [['userMessageText'], ['userMessageBg']],
    [['customMessageText'], ['customMessageBg', ...toolBackgrounds]],
    [['customMessageLabel'], ['customMessageBg', 'selectedBg', ...toolBackgrounds]],
    [['toolTitle', 'toolOutput', 'toolDiffAdded', 'toolDiffRemoved', 'toolDiffContext'], toolBackgrounds],
    [['mdHeading', 'mdLink', 'mdLinkUrl', 'mdCode', 'mdQuote', 'mdCodeBlock'], messageBackgrounds],
    [['mdCodeBlock'], toolBackgrounds],
    [['searchMatchText'], ['searchMatchBg']],
  ];
  const failures = [];
  for (const [foregrounds, backgrounds] of textOnBackgrounds) {
    for (const fg of foregrounds) {
      for (const bg of backgrounds) {
        const ratio = contrast(resolveColor(theme, fg), resolveColor(theme, bg));
        if (ratio < 4.5) failures.push(`${fg} on ${bg}: ${ratio.toFixed(2)}:1`);
      }
    }
  }
  assert.deepEqual(failures, [], 'Text contrast below 4.5:1');
});

test('Pi validates and loads the theme', {
  skip: !loaderPath || !existsSync(loaderPath)
    ? 'Pi not found; set PI_CODING_AGENT_PACKAGE_DIR to the installed Pi npm package directory'
    : false,
}, async () => {
  const { loadThemeFromPath, setThemeJsonValidator } = await import(pathToFileURL(loaderPath));
  const schemaPath = join(piPackageDir, 'dist/modes/interactive/theme/theme-schema.js');
  const { validateThemeJson } = await import(pathToFileURL(schemaPath));
  setThemeJsonValidator(validateThemeJson);
  const theme = loadThemeFromPath(themePath, 'truecolor');
  assert.equal(theme.name, basename(themePath, '.json'));
  assert.equal(theme.appearance, 'dark');
});
