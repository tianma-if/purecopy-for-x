(function () {
  'use strict';

  if (globalThis.__PURECOPY_CONTENT_READY__) return;
  globalThis.__PURECOPY_CONTENT_READY__ = true;

  const Formatter = globalThis.PureCopyFormatter;
  if (!Formatter) return;

  const BTN_MARKER_ATTR = 'data-purecopy-btn';
  const TOAST_ID = 'purecopy-toast';

  let currentSettings = Formatter.mergeSettings(Formatter.DEFAULT_SETTINGS);
  let toastTimer = null;
  let lastContextArticle = null;
  let lastContextClientY = null;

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
      noTargetPost: '未定位到推文，请在推文上右键使用 PureCopy',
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
      noTargetPost: 'No post found — right-click on a post to use PureCopy',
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
   * Works on both classic X (data-testid="tweet") and the 2026 Tailwind X web client.
   */
  function isInsideQuotedTweet(el, article) {
    let node = el ? el.parentElement : null;
    while (node && node !== article) {
      if (node.tagName === 'ARTICLE') {
        return true;
      }
      if (node.getAttribute('role') === 'link') {
        const hasQuotedHeader = Boolean(
          node.querySelector(
            'article, [data-testid="User-Name"], [data-testid="Tweet-User-Avatar"]'
          )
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
   * Returns true if `article` is a top-level X post container (not a nested quoted tweet).
   */
  function isTopLevelPostArticle(article) {
    if (!article || article.tagName !== 'ARTICLE') return false;
    if (article.parentElement && article.parentElement.closest('article')) {
      return false;
    }
    if (article.getAttribute('data-testid') === 'tweet') {
      return true;
    }
    return Boolean(findPrimaryActionBar(article));
  }

  /**
   * Finds the primary post action bar inside `article` across both classic & 2026 X DOMs.
   */
  function findPrimaryActionBar(article) {
    const groups = article.querySelectorAll('div[role="group"]');
    for (const group of groups) {
      if (isInsideQuotedTweet(group, article)) continue;
      // Classic X data-testid attributes or 2026 X data-engagement-action attributes
      if (
        group.querySelector(
          '[data-testid="reply"], [data-testid="retweet"], [data-testid="like"], [data-testid="unlike"], [data-testid="bookmark"], [data-testid="removeBookmark"], [data-engagement-action="reply"], [data-engagement-action="retweet"], [data-engagement-action="like"], [data-engagement-action="bookmark"], [data-engagement-action="share"]'
        )
      ) {
        return group;
      }
    }
    return null;
  }

  /**
   * Recursively extracts readable text from a post text DOM node,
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
    if (tag === 'SCRIPT' || tag === 'STYLE' || tag === 'SVG' || tag === 'BUTTON') {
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
    // 1. Classic X DOM
    const classicCandidates = article.querySelectorAll('[data-testid="tweetText"]');
    const classicTexts = [];
    for (const el of classicCandidates) {
      if (!isInsideQuotedTweet(el, article)) {
        classicTexts.push(extractNodeText(el));
      }
    }
    if (classicTexts.length > 0) {
      return Formatter.normalizePostText(classicTexts.join('\n\n'));
    }

    // 2. 2026 Tailwind X DOM: primary post body lives in <div lang="..." dir="auto">
    const langCandidates = article.querySelectorAll('[lang][dir="auto"]');
    const primaryLangEls = [];
    for (const el of langCandidates) {
      if (isInsideQuotedTweet(el, article)) continue;
      if (el.closest('button, a, [role="group"]')) continue;
      // Avoid double-counting nested [lang] elements
      if (primaryLangEls.some((parent) => parent.contains(el))) continue;
      primaryLangEls.push(el);
    }
    if (primaryLangEls.length > 0) {
      const texts = primaryLangEls.map((el) => extractNodeText(el)).filter(Boolean);
      const joined = Formatter.normalizePostText(texts.join('\n\n'));
      if (joined) return joined;
    }

    // 3. Fallback for X Articles / long-form rich text views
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
    // 1. Classic X DOM
    const userNames = article.querySelectorAll('[data-testid="User-Name"]');
    let primaryBlock = null;
    for (const el of userNames) {
      if (!isInsideQuotedTweet(el, article)) {
        primaryBlock = el;
        break;
      }
    }
    if (primaryBlock) {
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

    // 2. 2026 Tailwind X DOM: inspect top profile links <a href="/username">
    const profileLinks = article.querySelectorAll('a[href^="/"]');
    let handle = '';
    let author = '';
    for (const link of profileLinks) {
      if (isInsideQuotedTweet(link, article)) continue;
      const href = link.getAttribute('href') || '';
      const match = href.match(/^\/([A-Za-z0-9_]+)$/);
      if (!match) continue;
      const candidateHandle = match[1];
      const text = Formatter.normalizePostText(extractNodeText(link));
      if (!text) continue;

      if (text.startsWith('@')) {
        if (!handle) handle = text.replace(/^@+/, '') || candidateHandle;
      } else if (!author) {
        author = text;
        if (!handle) handle = candidateHandle;
      }
      if (author && handle) break;
    }

    return { author, handle };
  }

  function extractPostUrl(article, fallbackHandle) {
    const statusLinks = article.querySelectorAll('a[href*="/status/"]');

    // 1. Classic X: <a href="/user/status/id"><time>...</time></a> outside any quoted tweet
    for (const link of statusLinks) {
      if (isInsideQuotedTweet(link, article)) continue;
      if (!link.querySelector('time')) continue;
      const href = link.getAttribute('href') || '';
      if (/^\/[^/]+\/status\/\d+/i.test(href)) {
        return new URL(href, window.location.origin).toString();
      }
    }

    // 2. Direct canonical status link: <a href="/user/status/id"> (covers 2026 X timestamp link!)
    for (const link of statusLinks) {
      if (isInsideQuotedTweet(link, article)) continue;
      const href = link.getAttribute('href') || '';
      const match = href.match(/^\/([^/]+)\/status\/(\d+)$/i);
      if (match) {
        return `${window.location.origin}/${match[1]}/status/${match[2]}`;
      }
    }

    // 3. Derived from /status/<id>/analytics or /photo/1 (e.g. promoted/card posts)
    for (const link of statusLinks) {
      if (isInsideQuotedTweet(link, article)) continue;
      const href = link.getAttribute('href') || '';
      const match = href.match(/^\/([^/]+)\/status\/(\d+)(?:\/(?:analytics|photo|video|quotes))?/i);
      if (match) {
        return `${window.location.origin}/${match[1]}/status/${match[2]}`;
      }
    }

    // 4. Focal tweet on a status detail page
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
    if (showMore && !isInsideQuotedTweet(showMore, article)) return true;

    // 2026 X "Show more" / "显示更多" link inside the post body
    const links = article.querySelectorAll('a[href*="/status/"], button');
    for (const el of links) {
      if (isInsideQuotedTweet(el, article)) continue;
      const label = (el.textContent || '').trim();
      if (label === 'Show more' || label === '显示更多') {
        return true;
      }
    }
    return false;
  }

  function extractPostData(article) {
    const { author, handle } = extractAuthorInfo(article);
    const text = extractPostText(article);
    const url = extractPostUrl(article, handle);
    const collapsed = isPostCollapsed(article);
    return { text, url, author, handle, collapsed };
  }

  function copyViaExecCommand(text) {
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

  async function writeClipboard(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      try {
        const result = await Promise.race([
          navigator.clipboard.writeText(text).then(() => true),
          new Promise((resolve) => setTimeout(() => resolve('timeout'), 400)),
        ]);
        if (result === true) return true;
      } catch {
        // Fall through to execCommand fallback
      }
    }

    return copyViaExecCommand(text);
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

  async function handleCopyButtonClick(btn, article, event) {
    const post = extractPostData(article);
    const modeOverride = event && event.altKey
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
  }

  function createCopyButton() {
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

    wrapper.appendChild(btn);
    return wrapper;
  }

  // Capture-phase delegated click listener works even if X clones DOM or an old button remained from reload
  document.addEventListener(
    'click',
    (event) => {
      const target = event.target instanceof Element ? event.target : null;
      const btn = target ? target.closest(`[${BTN_MARKER_ATTR}]`) : null;
      if (!btn) return;

      event.preventDefault();
      event.stopPropagation();

      const article = findClosestTopLevelArticle(btn);
      if (!article) {
        showToast(t('noTargetPost'), true);
        return;
      }
      void handleCopyButtonClick(btn, article, event);
    },
    true
  );

  function injectButtonForArticle(article) {
    if (!isTopLevelPostArticle(article)) return;

    const actionBar = findPrimaryActionBar(article);
    if (!actionBar) return;

    if (actionBar.querySelector(`[${BTN_MARKER_ATTR}]`)) {
      return;
    }

    const btnWrapper = createCopyButton();

    // 1. 2026 X & Classic X: sit cleanly inside the trailing Bookmark+Share flex group
    const anchorAction = actionBar.querySelector(
      '[data-engagement-action="share"], [data-engagement-action="bookmark"], [data-testid="bookmark"], [data-testid="removeBookmark"]'
    );
    if (anchorAction) {
      let container = anchorAction;
      while (container && container.parentElement !== actionBar) {
        container = container.parentElement;
      }
      if (container && container.parentElement === actionBar) {
        const display = window.getComputedStyle(container).display;
        if (display === 'flex' || display === 'inline-flex') {
          container.appendChild(btnWrapper);
          return;
        }
      }
    }

    actionBar.appendChild(btnWrapper);
  }

  function scanTweets(rootNode) {
    const scope = rootNode && rootNode.querySelectorAll ? rootNode : document;
    if (scope instanceof Element && scope.tagName === 'ARTICLE') {
      injectButtonForArticle(scope);
    }
    const articles = scope.querySelectorAll('article');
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
      if (
        (mutation.addedNodes && mutation.addedNodes.length > 0) ||
        (mutation.removedNodes && mutation.removedNodes.length > 0)
      ) {
        scheduleScan();
        return;
      }
    }
  });

  function findClosestTopLevelArticle(el) {
    if (!el || !(el instanceof Element)) return null;
    let node = el.closest('article');
    while (node) {
      if (isTopLevelPostArticle(node)) return node;
      node = node.parentElement ? node.parentElement.closest('article') : null;
    }
    return null;
  }

  function getAllTopLevelPostArticles() {
    return Array.from(document.querySelectorAll('article')).filter(isTopLevelPostArticle);
  }

  function resolveContextArticle() {
    // 1. Exact article under the right-click cursor
    if (lastContextArticle && lastContextArticle.isConnected && isTopLevelPostArticle(lastContextArticle)) {
      return lastContextArticle;
    }

    // 2. Article containing the active text selection
    const sel = window.getSelection && window.getSelection();
    if (sel && sel.anchorNode) {
      const anchorEl =
        sel.anchorNode.nodeType === Node.ELEMENT_NODE
          ? sel.anchorNode
          : sel.anchorNode.parentElement;
      const fromSelection = findClosestTopLevelArticle(anchorEl);
      if (fromSelection) return fromSelection;
    }

    const allArticles = getAllTopLevelPostArticles();
    if (allArticles.length === 0) return null;

    // 3. On a /status/<id> detail page, match the focal post even if user right-clicked in page margin
    const pageMatch = window.location.pathname.match(/^\/([^/]+)\/status\/(\d+)/i);
    if (pageMatch) {
      const targetId = pageMatch[2];
      const byStatusId = allArticles.find((art) =>
        Boolean(art.querySelector(`a[href*="/status/${targetId}"]`))
      );
      if (byStatusId) return byStatusId;
      return allArticles[0];
    }

    // 4. On timelines, if user right-clicked in the horizontal whitespace beside a tweet, match by Y coordinate
    if (typeof lastContextClientY === 'number') {
      const byY = allArticles.find((art) => {
        const rect = art.getBoundingClientRect();
        return rect.top <= lastContextClientY && lastContextClientY <= rect.bottom;
      });
      if (byY) return byY;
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
      lastContextArticle = findClosestTopLevelArticle(target);
      lastContextClientY = typeof event.clientY === 'number' ? event.clientY : null;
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
