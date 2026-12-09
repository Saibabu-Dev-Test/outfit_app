// What the Earn partner wall (WebView) does with each link it is asked to open.
//   load      keep it inside the wall (web pages, and frames such as about:blank / data: / blob:)
//   external  open it with the phone (Play Store, UPI, other apps); `url` is what Linking can open
//   ignore    nothing to open (an intent:// link with no app package and no fallback page)
// Before: every non-http link (about:blank frames, intent://) went to Linking.openURL, which can't
// open intent:// links on Android and broke survey frames, so tasks errored or bounced out.

export type WallLink = { action: 'load' } | { action: 'external'; url: string } | { action: 'ignore' };

const IN_WALL = /^(https?:|about:|data:|blob:|javascript:)/i;

// intent://...#Intent;scheme=x;package=p;S.browser_fallback_url=...;end
export const intentTarget = (url: string): string | null => {
  const hash = url.indexOf('#Intent;');
  const body = hash >= 0 ? url.slice(hash + 8) : '';
  const parts = body.split(';');
  const get = (k: string) => {
    const p = parts.find(x => x.startsWith(k + '='));
    return p ? p.slice(k.length + 1) : '';
  };
  const fallback = get('S.browser_fallback_url');
  if (fallback) {
    try {
      const f = decodeURIComponent(fallback);
      if (/^https?:\/\//i.test(f) || /^market:/i.test(f)) return f;
    } catch {
      // bad encoding: try the package below
    }
  }
  const pkg = get('package');
  if (pkg && /^[\w.]+$/.test(pkg)) return `market://details?id=${pkg}`;
  const scheme = get('scheme');
  if (scheme && /^[a-z][\w+.-]*$/i.test(scheme) && hash > 0) {
    const rest = url.slice('intent:'.length, hash);
    return `${scheme}:${rest}`;
  }
  return null;
};

export const wallLinkAction = (url: string, isTopFrame = true): WallLink => {
  const u = (url || '').trim();
  if (!u) return { action: 'ignore' };
  if (IN_WALL.test(u)) return { action: 'load' };
  // A sub-frame (survey iframe, tracker pixel) never leaves the app
  if (!isTopFrame) return { action: 'load' };
  if (/^intent:/i.test(u)) {
    const t = intentTarget(u);
    return t ? { action: 'external', url: t } : { action: 'ignore' };
  }
  return { action: 'external', url: u };
};

// Chrome's user agent without the WebView "; wv" mark and "Version/4.0": several survey partners
// refuse or error inside an app WebView that announces itself.
export const browserUserAgent = (androidRelease: string | number = '14'): string =>
  `Mozilla/5.0 (Linux; Android ${androidRelease}; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36`;
