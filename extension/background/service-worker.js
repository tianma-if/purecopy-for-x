'use strict';

const X_URL_PATTERNS = ['https://x.com/*', 'https://twitter.com/*'];

const MENU_IDS = {
  ROOT: 'purecopy-root',
  SELECTION: 'purecopy-copy-selection',
  FULL: 'purecopy-copy-full',
  HOOK: 'purecopy-copy-hook',
  URL: 'purecopy-copy-url',
};

const LABELS = {
  zh: {
    root: 'PureCopy for X',
    selection: '复制选中内容 + 推文链接',
    full: '复制完整正文 + 链接',
    hook: '复制引流摘要 + 链接',
    url: '仅复制干净推文链接',
  },
  en: {
    root: 'PureCopy for X',
    selection: 'Copy selection + post link',
    full: 'Copy full post + link',
    hook: 'Copy excerpt + link',
    url: 'Copy clean post link only',
  },
};

function resolveLang(prefLang) {
  if (prefLang === 'zh' || prefLang === 'en') return prefLang;
  const uiLang = (chrome.i18n && chrome.i18n.getUILanguage ? chrome.i18n.getUILanguage() : 'en').toLowerCase();
  return uiLang.startsWith('zh') ? 'zh' : 'en';
}

function buildContextMenus(prefLang) {
  const dict = LABELS[resolveLang(prefLang)] || LABELS.en;

  chrome.contextMenus.removeAll(() => {
    if (chrome.runtime.lastError) return;

    chrome.contextMenus.create({
      id: MENU_IDS.ROOT,
      title: dict.root,
      contexts: ['page', 'selection', 'link', 'image'],
      documentUrlPatterns: X_URL_PATTERNS,
    });

    chrome.contextMenus.create({
      id: MENU_IDS.SELECTION,
      parentId: MENU_IDS.ROOT,
      title: dict.selection,
      contexts: ['selection'],
      documentUrlPatterns: X_URL_PATTERNS,
    });

    chrome.contextMenus.create({
      id: MENU_IDS.FULL,
      parentId: MENU_IDS.ROOT,
      title: dict.full,
      contexts: ['page', 'selection', 'link', 'image'],
      documentUrlPatterns: X_URL_PATTERNS,
    });

    chrome.contextMenus.create({
      id: MENU_IDS.HOOK,
      parentId: MENU_IDS.ROOT,
      title: dict.hook,
      contexts: ['page', 'selection', 'link', 'image'],
      documentUrlPatterns: X_URL_PATTERNS,
    });

    chrome.contextMenus.create({
      id: MENU_IDS.URL,
      parentId: MENU_IDS.ROOT,
      title: dict.url,
      contexts: ['page', 'selection', 'link', 'image'],
      documentUrlPatterns: X_URL_PATTERNS,
    });
  });
}

function syncMenusFromStorage() {
  chrome.storage.sync.get({ language: 'auto' }, (items) => {
    if (chrome.runtime.lastError) {
      buildContextMenus('auto');
      return;
    }
    buildContextMenus(items.language);
  });
}

chrome.runtime.onInstalled.addListener(() => {
  syncMenusFromStorage();
});

chrome.runtime.onStartup.addListener(() => {
  syncMenusFromStorage();
});

chrome.storage.onChanged.addListener((changes, areaName) => {
  if (areaName === 'sync' && changes.language) {
    buildContextMenus(changes.language.newValue);
  }
});

chrome.contextMenus.onClicked.addListener((info, tab) => {
  if (!tab || typeof tab.id !== 'number') return;

  const validActions = new Set([
    MENU_IDS.SELECTION,
    MENU_IDS.FULL,
    MENU_IDS.HOOK,
    MENU_IDS.URL,
  ]);
  if (!validActions.has(info.menuItemId)) return;

  chrome.tabs.sendMessage(
    tab.id,
    {
      type: 'PURECOPY_CONTEXT_ACTION',
      action: info.menuItemId,
      selectionText: info.selectionText || '',
      linkUrl: info.linkUrl || '',
    },
    () => {
      // Ignore error if content script is not injected on an unsupported/unloaded page
      void chrome.runtime.lastError;
    }
  );
});
