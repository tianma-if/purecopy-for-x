import { describe, expect, test } from 'bun:test';
import Formatter from '../extension/shared/formatter.js';

describe('PureCopyFormatter.normalizePostUrl', () => {
  test('strips tracking query params and normalizes twitter.com to x.com', () => {
    expect(
      Formatter.normalizePostUrl(
        'https://x.com/GoSailGlobal/status/2131653793192530039?a=qgg2LSuzSwQV2Av0vd4&s=20',
        true
      )
    ).toBe('https://x.com/GoSailGlobal/status/2131653793192530039');

    expect(
      Formatter.normalizePostUrl(
        'https://twitter.com/tianma_if/status/2131979409171349850/photo/1?t=abc&s=46',
        true
      )
    ).toBe('https://x.com/tianma_if/status/2131979409171349850');
  });

  test('preserves raw url when cleanUrl is false', () => {
    const raw = 'https://x.com/tianma_if/status/2131979409171349850?s=20';
    expect(Formatter.normalizePostUrl(raw, false)).toBe(raw);
  });
});

describe('PureCopyFormatter.formatPost', () => {
  const samplePost = {
    text: '第一段核心观点。\n\n第二段展开说明细节。\n\n第三段总结与彩蛋。',
    url: 'https://x.com/tianma_if/status/2131979409171349850?s=20',
    author: '天马',
    handle: 'tianma_if',
  };

  test('default mode outputs full text + blank line + clean URL with zero watermark', () => {
    const { output, truncated, effectiveMode } = Formatter.formatPost(
      samplePost,
      Formatter.DEFAULT_SETTINGS
    );
    expect(effectiveMode).toBe('full');
    expect(truncated).toBe(false);
    expect(output).toBe(
      '第一段核心观点。\n\n第二段展开说明细节。\n\n第三段总结与彩蛋。\n\nhttps://x.com/tianma_if/status/2131979409171349850'
    );
    expect(output.toLowerCase()).not.toContain('purecopy');
    expect(output.toLowerCase()).not.toContain('reposted');
  });

  test('hook mode truncates by paragraphs with ellipsis', () => {
    const { output, truncated, effectiveMode } = Formatter.formatPost(samplePost, {
      ...Formatter.DEFAULT_SETTINGS,
      mode: 'hook',
      hookType: 'paragraphs',
      hookParagraphs: 2,
      appendEllipsis: true,
    });
    expect(effectiveMode).toBe('hook');
    expect(truncated).toBe(true);
    expect(output).toBe(
      '第一段核心观点。\n\n第二段展开说明细节。...\n\nhttps://x.com/tianma_if/status/2131979409171349850'
    );
  });

  test('hook mode truncates by character count safely with emojis', () => {
    const emojiPost = {
      text: '🔥🚀这是一段带表情符号的测试推文内容，用于验证字符截断不会把代理对截坏。',
      url: 'https://x.com/tianma_if/status/123456',
    };
    const { output, truncated } = Formatter.formatPost(emojiPost, {
      ...Formatter.DEFAULT_SETTINGS,
      mode: 'hook',
      hookType: 'chars',
      hookChars: 20,
      appendEllipsis: true,
    });
    expect(truncated).toBe(true);
    expect(output).toStartWith('🔥🚀这是一段带表情符号的测试推文内容，用...');
    expect(output).toContain('https://x.com/tianma_if/status/123456');
  });

  test('supports linkPrefix and includeAuthor', () => {
    const { output } = Formatter.formatPost(samplePost, {
      ...Formatter.DEFAULT_SETTINGS,
      linkPrefix: '来源：',
      includeAuthor: true,
    });
    expect(output).toStartWith('天马 (@tianma_if)\n\n第一段核心观点。');
    expect(output).toEndWith('\n\n来源：https://x.com/tianma_if/status/2131979409171349850');
  });

  test('supports modeOverride for Alt+Click toggle', () => {
    const { output, effectiveMode } = Formatter.formatPost(
      samplePost,
      { ...Formatter.DEFAULT_SETTINGS, mode: 'full', hookParagraphs: 1 },
      'hook'
    );
    expect(effectiveMode).toBe('hook');
    expect(output).toBe(
      '第一段核心观点。...\n\nhttps://x.com/tianma_if/status/2131979409171349850'
    );
  });

  test('supports custom template variables', () => {
    const { output } = Formatter.formatPost(samplePost, {
      ...Formatter.DEFAULT_SETTINGS,
      useCustomTemplate: true,
      linkPrefix: '原文：',
      customTemplate: '【{{author}} {{handle}}】\n{{text}}\n\n{{link}}',
    });
    expect(output).toBe(
      '【天马 @tianma_if】\n第一段核心观点。\n\n第二段展开说明细节。\n\n第三段总结与彩蛋。\n\n原文：https://x.com/tianma_if/status/2131979409171349850'
    );
  });

  test('handles image-only post (no text, only url)', () => {
    const { output } = Formatter.formatPost(
      { text: '', url: 'https://x.com/tianma_if/status/999?s=20' },
      Formatter.DEFAULT_SETTINGS
    );
    expect(output).toBe('https://x.com/tianma_if/status/999');
  });
});
