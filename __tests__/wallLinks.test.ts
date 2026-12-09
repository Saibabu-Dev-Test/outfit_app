import { browserUserAgent, intentTarget, wallLinkAction } from '../src/services/wallLinks';

describe('wallLinkAction', () => {
  it('keeps web pages and frames inside the wall', () => {
    expect(wallLinkAction('https://web.bitlabs.ai/?uid=1')).toEqual({ action: 'load' });
    expect(wallLinkAction('about:blank')).toEqual({ action: 'load' });
    expect(wallLinkAction('about:srcdoc')).toEqual({ action: 'load' });
    expect(wallLinkAction('blob:https://x/1')).toEqual({ action: 'load' });
    expect(wallLinkAction('market://details?id=a.b', false)).toEqual({ action: 'load' });
  });
  it('opens store / app links outside', () => {
    expect(wallLinkAction('market://details?id=com.game')).toEqual({ action: 'external', url: 'market://details?id=com.game' });
    expect(wallLinkAction('upi://pay?pa=x')).toEqual({ action: 'external', url: 'upi://pay?pa=x' });
  });
  it('turns intent:// links into something Linking can open', () => {
    const fb = 'intent://x#Intent;scheme=game;package=com.game;S.browser_fallback_url=https%3A%2F%2Fplay.google.com%2Fstore%2Fapps%2Fdetails%3Fid%3Dcom.game;end';
    expect(wallLinkAction(fb)).toEqual({ action: 'external', url: 'https://play.google.com/store/apps/details?id=com.game' });
    expect(intentTarget('intent://details?id=com.game#Intent;scheme=market;package=com.android.vending;end')).toBe('market://details?id=com.android.vending');
    expect(intentTarget('intent://open#Intent;scheme=game;end')).toBe('game://open');
    expect(wallLinkAction('intent://x#Intent;end')).toEqual({ action: 'ignore' });
  });
  it('user agent has no WebView mark', () => {
    expect(browserUserAgent('13')).not.toMatch(/; wv|Version\/4\.0/);
  });
});
