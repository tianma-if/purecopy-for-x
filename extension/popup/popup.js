(function () {
  'use strict';

  const Formatter = globalThis.PureCopyFormatter;
  if (!Formatter) return;

  const I18N = {
    zh: {
      subtitle: '纯净推文复制 · 零广告尾巴',
      modeLabel: '默认复制模式',
      modeFull: '完整正文',
      modeHook: '引流截断',
      altTip: '小技巧：在 X 上按住 Option / Alt 点击按钮，可临时切换模式。',
      hookByLabel: '截断方式',
      byParagraphs: '按段落',
      byChars: '按字数',
      paragraphsCount: '保留前几段',
      charsCount: '最大字数',
      appendEllipsis: '截断末尾添加 ...',
      includeUrl: '附带推文链接',
      linkPrefix: '链接前缀（可选）',
      linkPrefixPlaceholder: '留空则直接输出链接，例如：来源：',
      prefixNone: '无前缀',
      cleanUrl: '自动清理追踪参数（?s=20）',
      includeAuthor: '开头附带作者（@用户名）',
      useCustomTemplate: '使用自定义模板',
      templateVars: '可用变量：{{text}} {{link}} {{url}} {{author}} {{handle}}',
      previewLabel: '实时效果预览',
      copyPreview: '复制示例',
      copiedPreview: '已复制 ✓',
      pureBadge: '100% 纯本地 · 零广告尾巴',
      sampleText:
        '刚开源了一个超轻量 X 推文复制插件，彻底告别免费插件强塞的推广尾巴。\n\n一键复制正文 + 干净原链，支持按段落/字数截断，往微信群转发引流刚刚好。\n\n完整源码和安装方式都在这条推文评论区里，欢迎自取。',
      sampleAuthor: '天马',
      sampleHandle: 'tianma_if',
    },
    en: {
      subtitle: 'Zero watermarks. Zero ads.',
      modeLabel: 'Copy Mode',
      modeFull: 'Full Post',
      modeHook: 'Excerpt / Hook',
      altTip: 'Tip: Alt / Option + Click on X temporarily switches mode.',
      hookByLabel: 'Truncate by',
      byParagraphs: 'Paragraphs',
      byChars: 'Characters',
      paragraphsCount: 'First paragraphs',
      charsCount: 'Max characters',
      appendEllipsis: 'Append "..." when truncated',
      includeUrl: 'Include post link',
      linkPrefix: 'Link prefix (optional)',
      linkPrefixPlaceholder: 'Leave empty for clean URL, e.g. Source: ',
      prefixNone: 'None',
      cleanUrl: 'Strip tracking params (?s=20)',
      includeAuthor: 'Include author (@handle)',
      useCustomTemplate: 'Use custom template',
      templateVars: 'Variables: {{text}} {{link}} {{url}} {{author}} {{handle}}',
      previewLabel: 'Live Preview',
      copyPreview: 'Copy sample',
      copiedPreview: 'Copied ✓',
      pureBadge: '100% Local · No Watermark',
      sampleText:
        'Just open-sourced a clean, ad-free Chrome extension for copying X posts.\n\nOne click copies your post text + canonical URL — with optional excerpt mode for sharing into chat groups.\n\nFull source code and setup details are in the replies below.',
      sampleAuthor: 'Tianma',
      sampleHandle: 'tianma_if',
    },
  };

  let settings = Formatter.mergeSettings(Formatter.DEFAULT_SETTINGS);

  const els = {
    langToggle: document.getElementById('langToggle'),
    modeFull: document.getElementById('modeFull'),
    modeHook: document.getElementById('modeHook'),
    hookOptions: document.getElementById('hookOptions'),
    hookByParagraphs: document.getElementById('hookByParagraphs'),
    hookByChars: document.getElementById('hookByChars'),
    paragraphsRow: document.getElementById('paragraphsRow'),
    charsRow: document.getElementById('charsRow'),
    hookParagraphs: document.getElementById('hookParagraphs'),
    hookChars: document.getElementById('hookChars'),
    appendEllipsis: document.getElementById('appendEllipsis'),
    includeUrl: document.getElementById('includeUrl'),
    linkSettings: document.getElementById('linkSettings'),
    linkPrefix: document.getElementById('linkPrefix'),
    prefixChips: document.getElementById('prefixChips'),
    cleanUrl: document.getElementById('cleanUrl'),
    includeAuthor: document.getElementById('includeAuthor'),
    useCustomTemplate: document.getElementById('useCustomTemplate'),
    templateBox: document.getElementById('templateBox'),
    customTemplate: document.getElementById('customTemplate'),
    previewOutput: document.getElementById('previewOutput'),
    copyPreviewBtn: document.getElementById('copyPreviewBtn'),
  };

  function resolveLang() {
    if (settings.language === 'zh' || settings.language === 'en') {
      return settings.language;
    }
    return (navigator.language || 'en').toLowerCase().startsWith('zh') ? 'zh' : 'en';
  }

  function dict() {
    return I18N[resolveLang()] || I18N.en;
  }

  function applyI18n() {
    const d = dict();
    document.querySelectorAll('[data-i18n]').forEach((node) => {
      const key = node.getAttribute('data-i18n');
      if (d[key]) node.textContent = d[key];
    });
    els.linkPrefix.placeholder = d.linkPrefixPlaceholder;
    els.langToggle.textContent = resolveLang() === 'zh' ? 'EN' : '中文';
  }

  function updatePreview() {
    const d = dict();
    const samplePost = {
      text: d.sampleText,
      author: d.sampleAuthor,
      handle: d.sampleHandle,
      url: 'https://x.com/tianma_if/status/2131979409171349850?s=20',
    };
    const { output } = Formatter.formatPost(samplePost, settings);
    els.previewOutput.textContent = output;
  }

  function syncUI() {
    applyI18n();

    els.modeFull.classList.toggle('active', settings.mode === 'full');
    els.modeHook.classList.toggle('active', settings.mode === 'hook');
    els.hookOptions.classList.toggle('hidden', settings.mode !== 'hook');

    els.hookByParagraphs.classList.toggle('active', settings.hookType === 'paragraphs');
    els.hookByChars.classList.toggle('active', settings.hookType === 'chars');
    els.paragraphsRow.classList.toggle('hidden', settings.hookType !== 'paragraphs');
    els.charsRow.classList.toggle('hidden', settings.hookType !== 'chars');

    els.hookParagraphs.value = String(settings.hookParagraphs);
    els.hookChars.value = String(settings.hookChars);
    els.appendEllipsis.checked = settings.appendEllipsis;

    els.includeUrl.checked = settings.includeUrl;
    els.linkSettings.classList.toggle('hidden', !settings.includeUrl);
    els.linkPrefix.value = settings.linkPrefix;
    els.cleanUrl.checked = settings.cleanUrl;
    els.includeAuthor.checked = settings.includeAuthor;

    els.prefixChips.querySelectorAll('.chip').forEach((chip) => {
      chip.classList.toggle('active', chip.dataset.prefix === settings.linkPrefix);
    });

    els.useCustomTemplate.checked = settings.useCustomTemplate;
    els.templateBox.classList.toggle('hidden', !settings.useCustomTemplate);
    els.customTemplate.value = settings.customTemplate;

    updatePreview();
  }

  function saveSettings(patch) {
    settings = Formatter.mergeSettings({ ...settings, ...patch });
    syncUI();
    if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.sync) {
      chrome.storage.sync.set(settings);
    }
  }

  // Event bindings
  els.langToggle.addEventListener('click', () => {
    const nextLang = resolveLang() === 'zh' ? 'en' : 'zh';
    saveSettings({ language: nextLang });
  });

  els.modeFull.addEventListener('click', () => saveSettings({ mode: 'full' }));
  els.modeHook.addEventListener('click', () => saveSettings({ mode: 'hook' }));

  els.hookByParagraphs.addEventListener('click', () => saveSettings({ hookType: 'paragraphs' }));
  els.hookByChars.addEventListener('click', () => saveSettings({ hookType: 'chars' }));

  els.hookParagraphs.addEventListener('change', () => {
    saveSettings({ hookParagraphs: els.hookParagraphs.value });
  });
  els.hookChars.addEventListener('change', () => {
    saveSettings({ hookChars: els.hookChars.value });
  });
  els.appendEllipsis.addEventListener('change', () => {
    saveSettings({ appendEllipsis: els.appendEllipsis.checked });
  });

  els.includeUrl.addEventListener('change', () => {
    saveSettings({ includeUrl: els.includeUrl.checked });
  });
  els.linkPrefix.addEventListener('input', () => {
    saveSettings({ linkPrefix: els.linkPrefix.value });
  });
  els.prefixChips.addEventListener('click', (e) => {
    const chip = e.target.closest('.chip');
    if (!chip) return;
    saveSettings({ linkPrefix: chip.dataset.prefix || '' });
  });
  els.cleanUrl.addEventListener('change', () => {
    saveSettings({ cleanUrl: els.cleanUrl.checked });
  });
  els.includeAuthor.addEventListener('change', () => {
    saveSettings({ includeAuthor: els.includeAuthor.checked });
  });

  els.useCustomTemplate.addEventListener('change', () => {
    saveSettings({ useCustomTemplate: els.useCustomTemplate.checked });
  });
  els.customTemplate.addEventListener('input', () => {
    const val = els.customTemplate.value;
    settings = { ...settings, customTemplate: val };
    updatePreview();
    if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.sync) {
      chrome.storage.sync.set(Formatter.mergeSettings(settings));
    }
  });

  els.copyPreviewBtn.addEventListener('click', async () => {
    const text = els.previewOutput.textContent || '';
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
      const d = dict();
      els.copyPreviewBtn.textContent = d.copiedPreview;
      setTimeout(() => {
        els.copyPreviewBtn.textContent = dict().copyPreview;
      }, 1400);
    } catch {
      // Ignore clipboard failures in restricted preview contexts
    }
  });

  // Load persisted settings
  if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.sync) {
    chrome.storage.sync.get(Formatter.DEFAULT_SETTINGS, (items) => {
      if (!chrome.runtime.lastError) {
        settings = Formatter.mergeSettings(items);
      }
      syncUI();
    });
  } else {
    syncUI();
  }
})();
