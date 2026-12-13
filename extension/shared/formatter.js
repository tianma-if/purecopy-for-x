(function (root) {
  'use strict';

  const DEFAULT_SETTINGS = Object.freeze({
    mode: 'full', // 'full' | 'hook'
    hookType: 'paragraphs', // 'paragraphs' | 'chars'
    hookParagraphs: 2, // 1..6
    hookChars: 140, // 30..600
    appendEllipsis: true,
    includeUrl: true,
    linkPrefix: '',
    includeAuthor: false,
    cleanUrl: true,
    useCustomTemplate: false,
    customTemplate: '{{text}}\n\n{{link}}',
    language: 'auto', // 'auto' | 'zh' | 'en'
  });

  function mergeSettings(raw) {
    const src = raw && typeof raw === 'object' ? raw : {};
    return {
      mode: src.mode === 'hook' ? 'hook' : 'full',
      hookType: src.hookType === 'chars' ? 'chars' : 'paragraphs',
      hookParagraphs: clampInt(src.hookParagraphs, 1, 10, DEFAULT_SETTINGS.hookParagraphs),
      hookChars: clampInt(src.hookChars, 20, 1000, DEFAULT_SETTINGS.hookChars),
      appendEllipsis:
        typeof src.appendEllipsis === 'boolean'
          ? src.appendEllipsis
          : DEFAULT_SETTINGS.appendEllipsis,
      includeUrl:
        typeof src.includeUrl === 'boolean' ? src.includeUrl : DEFAULT_SETTINGS.includeUrl,
      linkPrefix: typeof src.linkPrefix === 'string' ? src.linkPrefix : DEFAULT_SETTINGS.linkPrefix,
      includeAuthor:
        typeof src.includeAuthor === 'boolean'
          ? src.includeAuthor
          : DEFAULT_SETTINGS.includeAuthor,
      cleanUrl: typeof src.cleanUrl === 'boolean' ? src.cleanUrl : DEFAULT_SETTINGS.cleanUrl,
      useCustomTemplate:
        typeof src.useCustomTemplate === 'boolean'
          ? src.useCustomTemplate
          : DEFAULT_SETTINGS.useCustomTemplate,
      customTemplate:
        typeof src.customTemplate === 'string' && src.customTemplate.trim().length > 0
          ? src.customTemplate
          : DEFAULT_SETTINGS.customTemplate,
      language:
        src.language === 'zh' || src.language === 'en' ? src.language : DEFAULT_SETTINGS.language,
    };
  }

  function clampInt(val, min, max, fallback) {
    const num = Number.parseInt(val, 10);
    if (!Number.isFinite(num)) return fallback;
    return Math.min(max, Math.max(min, num));
  }

  /**
   * Normalize line breaks and whitespace while preserving paragraph structure.
   */
  function normalizePostText(text) {
    if (!text) return '';
    return String(text)
      .replace(/\r\n?/g, '\n')
      .split('\n')
      .map((line) => line.replace(/[ \t]+$/g, ''))
      .join('\n')
      .replace(/\n{3,}/g, '\n\n')
      .trim();
  }

  /**
   * Normalize an X / Twitter status URL into canonical https://x.com/<handle>/status/<id>
   * when cleanUrl is enabled.
   */
  function normalizePostUrl(rawUrl, cleanUrl = true) {
    if (!rawUrl) return '';
    const trimmed = String(rawUrl).trim();
    if (!cleanUrl) return trimmed;

    try {
      const parsed = new URL(trimmed, 'https://x.com');
      const match = parsed.pathname.match(/^\/([^/]+)\/status\/(\d+)/i);
      if (match) {
        return `https://x.com/${match[1]}/status/${match[2]}`;
      }
      // Fallback: strip known tracking query params
      parsed.searchParams.delete('s');
      parsed.searchParams.delete('t');
      parsed.searchParams.delete('a');
      parsed.searchParams.delete('ref_src');
      parsed.searchParams.delete('ref_url');
      return parsed.toString();
    } catch {
      return trimmed;
    }
  }

  /**
   * Truncate post text for Hook / Excerpt mode.
   * Returns { text, truncated }.
   */
  function truncatePostText(text, settings) {
    const normalized = normalizePostText(text);
    if (!normalized) return { text: '', truncated: false };

    const cfg = mergeSettings(settings);
    let result = normalized;
    let truncated = false;

    if (cfg.hookType === 'paragraphs') {
      // Split on blank lines first; if single block with single newlines, split on non-empty lines
      let blocks = normalized.split(/\n{2,}/).filter((b) => b.trim().length > 0);
      let joiner = '\n\n';
      if (blocks.length === 1) {
        const lines = normalized.split('\n').filter((l) => l.trim().length > 0);
        if (lines.length > 1) {
          blocks = lines;
          joiner = '\n';
        }
      }
      if (blocks.length > cfg.hookParagraphs) {
        result = blocks.slice(0, cfg.hookParagraphs).join(joiner).trim();
        truncated = true;
      }
    } else {
      // Character count using Array.from so surrogate pairs (emoji) are not split in half
      const chars = Array.from(normalized);
      if (chars.length > cfg.hookChars) {
        let sliced = chars.slice(0, cfg.hookChars).join('');
        // Avoid cutting in the middle of an ASCII word if a space is nearby
        const lastChar = sliced[sliced.length - 1];
        const nextChar = chars[cfg.hookChars];
        if (/[A-Za-z0-9]/.test(lastChar) && /[A-Za-z0-9]/.test(nextChar)) {
          const lastSpace = sliced.lastIndexOf(' ');
          if (lastSpace > sliced.length * 0.65) {
            sliced = sliced.slice(0, lastSpace);
          }
        }
        result = sliced.trimEnd();
        truncated = true;
      }
    }

    if (truncated && cfg.appendEllipsis && !/(…|\.{3})$/.test(result)) {
      result = `${result}...`;
    }

    return { text: result, truncated };
  }

  /**
   * Format a post according to settings and optional mode override ('full' | 'hook').
   * Returns { output, truncated, effectiveMode }.
   */
  function formatPost(post, settings, modeOverride) {
    const cfg = mergeSettings(settings);
    const effectiveMode =
      modeOverride === 'full' || modeOverride === 'hook' ? modeOverride : cfg.mode;

    const rawText = normalizePostText(post && post.text ? post.text : '');
    const author = post && post.author ? String(post.author).trim() : '';
    const handle = post && post.handle ? String(post.handle).trim().replace(/^@+/, '') : '';
    const url = normalizePostUrl(post && post.url ? post.url : '', cfg.cleanUrl);

    let finalText = rawText;
    let truncated = false;

    if (effectiveMode === 'hook' && rawText) {
      const res = truncatePostText(rawText, cfg);
      finalText = res.text;
      truncated = res.truncated;
    }

    const linkLine = url ? `${cfg.linkPrefix}${url}` : '';

    if (cfg.useCustomTemplate) {
      const rendered = cfg.customTemplate
        .replace(/\{\{text\}\}/g, finalText)
        .replace(/\{\{url\}\}/g, url)
        .replace(/\{\{link\}\}/g, linkLine)
        .replace(/\{\{author\}\}/g, author)
        .replace(/\{\{handle\}\}/g, handle ? `@${handle}` : '')
        .replace(/\r\n?/g, '\n')
        .replace(/\n{3,}/g, '\n\n')
        .trim();

      return { output: rendered, truncated, effectiveMode };
    }

    const parts = [];
    if (cfg.includeAuthor && (author || handle)) {
      if (author && handle && author.toLowerCase() !== handle.toLowerCase()) {
        parts.push(`${author} (@${handle})`);
      } else if (handle) {
        parts.push(`@${handle}`);
      } else {
        parts.push(author);
      }
    }

    if (finalText) {
      parts.push(finalText);
    }

    if (cfg.includeUrl && linkLine) {
      parts.push(linkLine);
    }

    return {
      output: parts.join('\n\n').trim(),
      truncated,
      effectiveMode,
    };
  }

  const PureCopyFormatter = {
    DEFAULT_SETTINGS,
    mergeSettings,
    normalizePostText,
    normalizePostUrl,
    truncatePostText,
    formatPost,
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = PureCopyFormatter;
  } else {
    root.PureCopyFormatter = PureCopyFormatter;
  }
})(typeof globalThis !== 'undefined' ? globalThis : window);
