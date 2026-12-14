# Privacy Policy — PureCopy for X

**Last Updated:** 2026-12-13

PureCopy for X is designed with a strict zero-data-collection philosophy.

## What Data We Collect

**None.** PureCopy for X does not collect, transmit, sell, or share any personal data, browsing history, post content, or analytics.

## How the Extension Works

- **Local Processing Only:** When you click the copy button on `x.com` or `twitter.com`, PureCopy reads the visible text and link of that specific post locally in your browser and writes the formatted output directly to your system clipboard.
- **No Network Requests:** The extension makes zero external network requests and uses no analytics, telemetry, or third-party trackers.
- **Settings Storage:** Your formatting preferences (such as full vs. excerpt mode, link prefix, or custom template) are stored solely using Chrome's built-in `chrome.storage.sync` API so your preferences stay synced across your own Chrome profile.

## Permissions Used

- `storage`: Used exclusively to save your copy format preferences.
- `contextMenus`: Used exclusively to add the "PureCopy for X" right-click menu on `x.com` and `twitter.com` for copying selected text, full posts, excerpts, or clean links.
- `clipboardWrite`: Used exclusively to write the formatted post text and clean link directly to your system clipboard when you click the copy button or context menu, without prompting.
- `scripting`: Used exclusively to attach the content script into already-open `x.com` / `twitter.com` tabs upon installation or context menu invocation so users do not need to reload open tabs.
- Host access (`https://x.com/*`, `https://twitter.com/*`): Used exclusively to inject the native-styled copy button onto X posts and read the selected post's text/URL when you click the button or context menu.

## Contact

If you have any questions about this privacy policy, please open an issue at:
https://github.com/tianma-if/purecopy-for-x/issues
