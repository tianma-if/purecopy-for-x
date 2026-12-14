(function () {
  'use strict';

  const Formatter = globalThis.PureCopyFormatter;
  if (!Formatter) return;

  const BTN_MARKER_ATTR = 'data-purecopy-btn';
  const ARTICLE_PROCESSED_ATTR = 'data-purecopy-attached';
  const TOAST_ID = 'purecopy-toast';

  let currentSettings = Formatter.mergeSettings(Formatter.DEFAULT_SETTINGS);
  let toastTimer = null;
  let lastContextArticle = null;

  const I18N = {
    zh: {
      tooltipFull: 'PureCopy：一键复制全文与链接（Alt/Option + 点击切换引流截断）',
      tooltipHook: 'PureCopy：一键复制引流摘要与链接（Alt/Option + 点击切换完整正文）',
      copiedFull: '已纯净复制全文与链接',
      copiedHook: '已复制引流摘要与链接',
      copiedSelection: '已复制选中内容与链接',
      copiedUrlOnly: '已复制干净推文链接',
      copiedNoUrl: '已纯净复制正文',
      copiedEmpty: '未检测到可复制的推文正文，已复制链接',
      nothingToCopy: '未找到可复制的推文内容',
      noTargetPost: '请在推文区域右键使用 PureCopy',
      copyFailed: '复制失败，请重试',
      truncatedHint: '（原帖已折叠，展开后可复制全文）',
    },
    en: {
      tooltipFull: 'PureCopy: Copy full post & link (Alt/Option+Click for Excerpt)',
      tooltipHook: 'PureCopy: Copy excerpt & link (Alt/Option+Click for Full Post)',
      copiedFull: 'Copied full post & clean link',
      copiedHook: 'Copied excerpt & clean link',
      copiedSelection: 'Copied selection & clean link',
      copiedUrlOnly: 'Copied clean post link',
      copiedNoUrl: 'Copied post text',
      copiedEmpty: 'No post text found — copied clean link',
      nothingToCopy: 'Nothing to copy from this post',
      noTargetPost: 'Right-click on a post to use PureCopy',
      copyFailed: 'Failed to copy to clipboard',
      truncatedHint: ' (post collapsed — open post for full text)',
    },
  };

  function resolveLang() {
    if (currentSettings.language === 'zh' || currentSettings.language === 'en') {
      return currentSettings.language;
    }
    const navLang = (navigator.language || document.documentElement.lang || 'en').toLowerCase();
    return navLang.startsWith('zh') ? 'zh' : 'en';
  }

  function t(key) {
    const lang = resolveLang();
    return (I18N[lang] && I18N[lang][key]) || I18N.en[key] || key;
  }

  function loadSettings() {
    if (typeof chrome === 'undefined' || !chrome.storage || !chrome.storage.sync) return;
    chrome.storage.sync.get(Formatter.DEFAULT_SETTINGS, (items) => {
      if (chrome.runtime && chrome.runtime.lastError) return;
      currentSettings = Formatter.mergeSettings(items);
      refreshAllTooltips();
    });
  }

  if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.onChanged) {
    chrome.storage.onChanged.addListener((changes, areaName) => {
      if (areaName !== 'sync') return;
      const next = { ...currentSettings };
      for (const [key, change] of Object.entries(changes)) {
        next[key] = change.newValue;
      }
      currentSettings = Formatter.mergeSettings(next);
      refreshAllTooltips();
    });
  }

  function refreshAllTooltips() {
    const tip = currentSettings.mode === 'hook' ? t('tooltipHook') : t('tooltipFull');
    document.querySelectorAll(`[${BTN_MARKER_ATTR}]`).forEach((btn) => {
      btn.setAttribute('title', tip);
      btn.setAttribute('aria-label', tip);
    });
  }

  /**
   * Returns true if `el` is inside a nested quoted-tweet card inside `article`.
   */
  function isInsideQuotedTweet(el, article) {
    let node = el ? el.parentElement : null;
    while (node && node !== article) {
      if (node.matches('article[data-testid="tweet"]')) {
        return true;
      }
      if (node.getAttribute('role') === 'link') {
        const hasQuotedHeader = Boolean(
          node.querySelector('[data-testid="User-Name"], [data-testid="Tweet-User-Avatar"]')
        );
        if (hasQuotedHeader) {
          return true;
        }
      }
      node = node.parentElement;
    }
    return false;
  }

  /**
   * Recursively extracts readable text from an X tweetText DOM node,
   * preserving line breaks and emoji <img alt="...">.
   */
  function extractNodeText(node) {
    if (!node) return '';
    if (node.nodeType === Node.TEXT_NODE) {
      return node.nodeValue || '';
    }
    if (node.nodeType !== Node.ELEMENT_NODE) {
      return '';
    }

    const tag = node.tagName;
    if (tag === 'IMG') {
      return node.getAttribute('alt') || '';
    }
    if (tag === 'BR') {
      return '\n';
    }
    if (tag === 'SCRIPT' || tag === 'STYLE' || tag === 'SVG') {
      return '';
    }

    let out = '';
    for (const child of node.childNodes) {
      out += extractNodeText(child);
    }

    if (tag === 'DIV' || tag === 'P' || tag === 'LI') {
      if (out && !out.endsWith('\n')) {
        out += '\n';
      }
    }
    return out;
  }

  function extractPostText(article) {
    const candidates = article.querySelectorAll('[data-testid="tweetText"]');
    const primaryTexts = [];
    for (const el of candidates) {
      if (!isInsideQuotedTweet(el, article)) {
        primaryTexts.push(extractNodeText(el));
      }
    }

    if (primaryTexts.length > 0) {
      return Formatter.normalizePostText(primaryTexts.join('\n\n'));
    }

    // Fallback for X Articles / long-form rich text views
    const articleTitle = article.querySelector('[data-testid="twitter-article-title"]');
    const articleBody = article.querySelector('[data-testid="twitterArticleRichTextView"]');
    if (articleTitle || articleBody) {
      const parts = [];
      if (articleTitle && !isInsideQuotedTweet(articleTitle, article)) {
        parts.push(extractNodeText(articleTitle));
      }
      if (articleBody && !isInsideQuotedTweet(articleBody, article)) {
        parts.push(extractNodeText(articleBody));
      }
      return Formatter.normalizePostText(parts.join('\n\n'));
    }

    return '';
  }

  function extractAuthorInfo(article) {
    const userNames = article.querySelectorAll('[data-testid="User-Name"]');
    let primaryBlock = null;
    for (const el of userNames) {
      if (!isInsideQuotedTweet(el, article)) {
        primaryBlock = el;
        break;
      }
    }
    if (!primaryBlock) return { author: '', handle: '' };

    let handle = '';
    const links = primaryBlock.querySelectorAll('a[href^="/"]');
    for (const link of links) {
      const href = link.getAttribute('href') || '';
      const match = href.match(/^\/([A-Za-z0-9_]+)$/);
      if (match) {
        handle = match[1];
        break;
      }
    }

    let author = '';
    if (links.length > 0) {
      const firstText = Formatter.normalizePostText(extractNodeText(links[0]));
      if (firstText && !firstText.startsWith('@')) {
        author = firstText;
      }
    }

    return { author, handle };
  }

  function extractPostUrl(article, fallbackHandle) {
    // 1. Best signal: <a href="/user/status/id"><time>...</time></a> outside any quoted tweet
    const timeLinks = article.querySelectorAll('a[href*="/status/"]');
    for (const link of timeLinks) {
      if (isInsideQuotedTweet(link, article)) continue;
      if (!link.querySelector('time')) continue;
      const href = link.getAttribute('href') || '';
      if (/^\/[^/]+\/status\/\d+/i.test(href)) {
        return new URL(href, window.location.origin).toString();
      }
    }

    // 2. Any direct status link outside quoted tweets (excluding analytics/quotes/etc.)
    for (const link of timeLinks) {
      if (isInsideQuotedTweet(link, article)) continue;
      const href = link.getAttribute('href') || '';
      const match = href.match(/^\/([^/]+)\/status\/(\d+)$/i);
      if (match) {
        return `${window.location.origin}/${match[1]}/status/${match[2]}`;
      }
    }

    // 3. Focal tweet on a status detail page
    const pageMatch = window.location.pathname.match(/^\/([^/]+)\/status\/(\d+)/i);
    if (pageMatch) {
      if (!fallbackHandle || pageMatch[1].toLowerCase() === fallbackHandle.toLowerCase()) {
        return `${window.location.origin}/${pageMatch[1]}/status/${pageMatch[2]}`;
      }
    }

    return '';
  }

  function isPostCollapsed(article) {
    const showMore = article.querySelector('[data-testid="tweet-text-show-more-link"]');
    return Boolean(showMore && !isInsideQuotedTweet(showMore, article));
  }

  function extractPostData(article) {
    const { author, handle } = extractAuthorInfo(article);
    const text = extractPostText(article);
    const url = extractPostUrl(article, handle);
    const collapsed = isPostCollapsed(article);
    return { text, url, author, handle, collapsed };
  }

  async function writeClipboard(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      try {
        await navigator.clipboard.writeText(text);
        return true;
      } catch {
        // Fall through to execCommand fallback
      }
    }

    try {
      const textarea = document.createElement('textarea');
      textarea.value = text;
      textarea.setAttribute('readonly', '');
      textarea.style.position = 'fixed';
      textarea.style.top = '-9999px';
      textarea.style.left = '-9999px';
      document.body.appendChild(textarea);
      textarea.select();
      const ok = document.execCommand('copy');
      document.body.removeChild(textarea);
      return ok;
    } catch {
      return false;
    }
  }

  function showToast(message, isError = false) {
    let toast = document.getElementById(TOAST_ID);
    if (!toast) {
      toast = document.createElement('div');
      toast.id = TOAST_ID;
      toast.className = 'purecopy-toast';
      toast.setAttribute('role', 'status');
      toast.setAttribute('aria-live', 'polite');
      document.body.appendChild(toast);
    }

    toast.textContent = message;
    toast.classList.toggle('purecopy-toast--error', Boolean(isError));
    toast.classList.add('purecopy-toast--visible');

    if (toastTimer) {
      clearTimeout(toastTimer);
    }
    toastTimer = setTimeout(() => {
      toast.classList.remove('purecopy-toast--visible');
    }, 2200);
  }

  const COPY_ICON_SVG = `
    <svg viewBox="0 0 24 24" aria-hidden="true" class="purecopy-icon">
      <path d="M16 1H6C4.34 1 3 2.34 3 4v11h2V4c0-.55.45-1 1-1h10V1zm3 4H10C8.34 5 7 6.34 7 8v12c0 1.66 1.34 3 3 3h9c1.66 0 3-1.34 3-3V8c0-1.66-1.34-3-3-3zm1 15c0 .55-.45 1-1 1h-9c-.55 0-1-.45-1-1V8c0-.55.45-1 1-1h9c.55 0 1 .45 1 1v12z"/>
    </svg>
  `;

  const CHECK_ICON_SVG = `
    <svg viewBox="0 0 24 24" aria-hidden="true" class="purecopy-icon">
      <path d="M9.55 18.2L3.65 12.3l1.42-1.42 4.48 4.49 9.38-9.39 1.42 1.42-10.8 10.8z"/>
    </svg>
  `;

  function createCopyButton(article) {
    const wrapper = document.createElement('div');
    wrapper.className = 'purecopy-btn-wrap';

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'purecopy-btn';
    btn.setAttribute(BTN_MARKER_ATTR, '1');
    const tip = currentSettings.mode === 'hook' ? t('tooltipHook') : t('tooltipFull');
    btn.setAttribute('title', tip);
    btn.setAttribute('aria-label', tip);
    btn.innerHTML = `<span class="purecopy-btn-bg">${COPY_ICON_SVG}</span>`;

    btn.addEventListener('click', async (event) => {
      event.preventDefault();
      event.stopPropagation();

      const post = extractPostData(article);
      const modeOverride = event.altKey
        ? currentSettings.mode === 'hook'
          ? 'full'
          : 'hook'
        : undefined;

      const { output, effectiveMode } = Formatter.formatPost(post, currentSettings, modeOverride);

      if (!output) {
        showToast(t('nothingToCopy'), true);
        return;
      }

      const ok = await writeClipboard(output);
      if (!ok) {
        showToast(t('copyFailed'), true);
        return;
      }

      // Visual confirmation on button
      btn.classList.add('purecopy-btn--copied');
      btn.innerHTML = `<span class="purecopy-btn-bg">${CHECK_ICON_SVG}</span>`;
      setTimeout(() => {
        btn.classList.remove('purecopy-btn--copied');
        btn.innerHTML = `<span class="purecopy-btn-bg">${COPY_ICON_SVG}</span>`;
      }, 1500);

      let msg = '';
      if (!post.text && post.url) {
        msg = t('copiedEmpty');
      } else if (!currentSettings.includeUrl && !currentSettings.useCustomTemplate) {
        msg = t('copiedNoUrl');
      } else if (effectiveMode === 'hook') {
        msg = t('copiedHook');
      } else {
        msg = t('copiedFull');
      }

      if (effectiveMode === 'full' && post.collapsed) {
        msg += t('truncatedHint');
      }

      showToast(`✓ ${msg}`);
    });

    wrapper.appendChild(btn);
    return wrapper;
  }

  function findPrimaryActionBar(article) {
    const groups = article.querySelectorAll('div[role="group"]');
    for (const group of groups) {
      if (isInsideQuotedTweet(group, article)) continue;
      // Action bars contain reply / retweet / like buttons
      if (
        group.querySelector(
          '[data-testid="reply"], [data-testid="retweet"], [data-testid="like"], [data-testid="unlike"], [data-testid="bookmark"], [data-testid="removeBookmark"]'
        )
      ) {
        return group;
      }
    }
    return null;
  }

  function injectButtonForArticle(article) {
    if (!article || article.getAttribute(ARTICLE_PROCESSED_ATTR) === '1') {
      return;
    }

    const actionBar = findPrimaryActionBar(article);
    if (!actionBar) return;

    if (actionBar.querySelector(`[${BTN_MARKER_ATTR}]`)) {
      article.setAttribute(ARTICLE_PROCESSED_ATTR, '1');
      return;
    }

    const btnWrapper = createCopyButton(article);

    // If Bookmark & Share live together in the trailing flex container, sit right beside them
    const bookmarkBtn = actionBar.querySelector(
      '[data-testid="bookmark"], [data-testid="removeBookmark"]'
    );
    if (bookmarkBtn) {
      // Find the direct child of actionBar that contains bookmarkBtn
      let container = bookmarkBtn;
      while (container && container.parentElement !== actionBar) {
        container = container.parentElement;
      }
      if (container && container.parentElement === actionBar) {
        const display = window.getComputedStyle(container).display;
        if (display === 'flex' || display === 'inline-flex') {
          container.appendChild(btnWrapper);
          article.setAttribute(ARTICLE_PROCESSED_ATTR, '1');
          return;
        }
      }
    }

    actionBar.appendChild(btnWrapper);
    article.setAttribute(ARTICLE_PROCESSED_ATTR, '1');
  }

  function scanTweets(rootNode) {
    const scope = rootNode && rootNode.querySelectorAll ? rootNode : document;
    if (scope instanceof Element && scope.matches('article[data-testid="tweet"]')) {
      injectButtonForArticle(scope);
    }
    const articles = scope.querySelectorAll('article[data-testid="tweet"]');
    for (const article of articles) {
      injectButtonForArticle(article);
    }
  }

  let scheduled = false;
  function scheduleScan() {
    if (scheduled) return;
    scheduled = true;
    requestAnimationFrame(() => {
      scheduled = false;
      scanTweets(document);
    });
  }

  const observer = new MutationObserver((mutations) => {
    for (const mutation of mutations) {
      if (mutation.addedNodes && mutation.addedNodes.length > 0) {
        scheduleScan();
        return;
      }
    }
  });

  function resolveContextArticle() {
    if (lastContextArticle && lastContextArticle.isConnected) {
      return lastContextArticle;
    }

    const sel = window.getSelection && window.getSelection();
    if (sel && sel.anchorNode) {
      const anchorEl =
        sel.anchorNode.nodeType === Node.ELEMENT_NODE
          ? sel.anchorNode
          : sel.anchorNode.parentElement;
      const fromSelection = anchorEl && anchorEl.closest('article[data-testid="tweet"]');
      if (fromSelection) return fromSelection;
    }

    // On a status detail page, fall back to the focal tweet article
    if (/^\/[^/]+\/status\/\d+/i.test(window.location.pathname)) {
      const focal =
        document.querySelector('article[data-testid="tweet"][tabindex="-1"]') ||
        document.querySelector('article[data-testid="tweet"]');
      if (focal) return focal;
    }

    return null;
  }

  async function handleContextMenuAction(message) {
    const action = message && message.action;
    const article = resolveContextArticle();
    const pageStatusMatch = window.location.pathname.match(/^\/([^/]+)\/status\/(\d+)/i);
    const fallbackPageUrl = pageStatusMatch
      ? `${window.location.origin}/${pageStatusMatch[1]}/status/${pageStatusMatch[2]}`
      : '';

    if (action === 'purecopy-copy-url') {
      const linkUrl =
        message.linkUrl && /\/status\/\d+/i.test(message.linkUrl) ? message.linkUrl : '';
      const rawUrl =
        linkUrl || (article ? extractPostData(article).url : '') || fallbackPageUrl;
      const clean = Formatter.normalizePostUrl(rawUrl, currentSettings.cleanUrl);
      if (!clean) {
        showToast(t('noTargetPost'), true);
        return;
      }
      const ok = await writeClipboard(clean);
      showToast(ok ? `✓ ${t('copiedUrlOnly')}` : t('copyFailed'), !ok);
      return;
    }

    if (action === 'purecopy-copy-selection') {
      const liveSelection = window.getSelection ? window.getSelection().toString() : '';
      const selectedText = Formatter.normalizePostText(liveSelection || message.selectionText || '');
      const postData = article
        ? extractPostData(article)
        : { text: '', url: fallbackPageUrl, author: '', handle: '', collapsed: false };
      const url = postData.url || fallbackPageUrl;

      const { output } = Formatter.formatPost(
        { ...postData, text: selectedText, url },
        currentSettings,
        'full'
      );
      if (!output) {
        showToast(t('nothingToCopy'), true);
        return;
      }
      const ok = await writeClipboard(output);
      showToast(ok ? `✓ ${t('copiedSelection')}` : t('copyFailed'), !ok);
      return;
    }

    if (!article) {
      showToast(t('noTargetPost'), true);
      return;
    }

    const post = extractPostData(article);
    const modeOverride = action === 'purecopy-copy-hook' ? 'hook' : 'full';
    const { output, effectiveMode } = Formatter.formatPost(post, currentSettings, modeOverride);
    if (!output) {
      showToast(t('nothingToCopy'), true);
      return;
    }

    const ok = await writeClipboard(output);
    if (!ok) {
      showToast(t('copyFailed'), true);
      return;
    }

    let msg = '';
    if (!post.text && post.url) {
      msg = t('copiedEmpty');
    } else if (!currentSettings.includeUrl && !currentSettings.useCustomTemplate) {
      msg = t('copiedNoUrl');
    } else if (effectiveMode === 'hook') {
      msg = t('copiedHook');
    } else {
      msg = t('copiedFull');
    }

    if (effectiveMode === 'full' && post.collapsed) {
      msg += t('truncatedHint');
    }

    showToast(`✓ ${msg}`);
  }

  document.addEventListener(
    'contextmenu',
    (event) => {
      const target = event.target instanceof Element ? event.target : null;
      lastContextArticle = target ? target.closest('article[data-testid="tweet"]') : null;
    },
    true
  );

  if (typeof chrome !== 'undefined' && chrome.runtime && chrome.runtime.onMessage) {
    chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
      if (message && message.type === 'PURECOPY_CONTEXT_ACTION') {
        handleContextMenuAction(message).finally(() => {
          try {
            sendResponse({ ok: true });
          } catch {
            // Ignore closed channel
          }
        });
        return true;
      }
      return undefined;
    });
  }

  function init() {
    loadSettings();
    scanTweets(document);
    if (document.body) {
      observer.observe(document.body, { childList: true, subtree: true });
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init, { once: true });
  } else {
    init();
  }
})();
