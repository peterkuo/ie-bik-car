'use strict';

// (A) Region-locked Ireland (IE) tool: Beta single-language [en] (R127).
const messages = {
  en: {
    name: 'English',
    appTitle: 'IE Company Car BIK Calc',
    regionBadge: 'IE',
    help: 'Help & legal notes',
    close: 'Close',
    language: 'Language',
    auto: 'Automatic',
    share: 'Share tool link',
    shareCopied: 'Tool link copied.',
    shareFailed: 'Unable to copy link. Copy the URL from your browser.',
    pastTitle: 'Version history',
    pastCurrent: 'Current version',
    pastHint: 'Open a fixed version in a new tab with separate settings, or download its HTML file. Your current app stays unchanged.',
    openPast: 'Open',
    savePast: 'Download',
    pastAll: 'Show all versions',
    pastLoading: 'Loading…',
    pastEmpty: 'No earlier versions available.',
    pastUnavailable: 'Connect to the internet and reopen version history to retry.',
    installApple: 'In Safari, tap Share → Add to Home Screen → Add.',
    installAndroid: 'In Chrome, open the ⋮ menu and choose Install or Add to Home screen. Follow the prompts.',
    download: 'Download offline HTML',
    browserUpdates: 'Your browser checks for updates when you open this page.',
    updates: 'To update this installed app, select “Check for updates and install”. The new version takes effect next time you open it.',
    downloadHelp: 'Save the current version as an offline HTML file. This does not update the installed app. Download again for a newer version.',
    fixedVersion: 'The HTML file never updates itself, even online. Download it again for a newer version.',
    author: 'TaiOne sounds like Taiwan. If these little tools make your day a bit easier, I hope they’ll bring Taiwan a little closer to your heart.',
    feedback: 'Report issue / suggestion / wish',
    moreApps: 'More apps by TaiOne ↗',
    moreAppsAria: 'More apps by TaiOne (opens in a new tab)',
    checkUpdate: 'Check for updates and install',
    checking: 'Checking…',
    latest: 'Already up to date.',
    updated: 'Update saved. It will apply next time you open the app.',
    updateFailed: 'Update failed. Try again when online.',
    undo: 'Undo',
    resetDone: 'Inputs reset to blank.',
    restored: 'Previous inputs restored.',
    summaryCopied: 'BIK summary copied to clipboard.',
    copyFailed: 'Clipboard unavailable. Use Print / A4 instead.',
    presetLoaded: 'Example vehicle loaded.',
    disclaimer: 'For local estimation only — not formal tax or legal advice. Rules reflect Revenue Commissioners (Ireland) TDM Part 05-01-01b for tax years 2025–2026.',
    lawReviewBanner: 'Tax year 2025–2026 rules shown (scheduled review due 2027-01-01). Verify current rates with Revenue Commissioners; calculation remains open for reference and prior-year checks.'
  }
};

function matchLanguage() {
  return 'en';
}

function detectLanguage() {
  return 'en';
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = { messages, matchLanguage, detectLanguage };
}
