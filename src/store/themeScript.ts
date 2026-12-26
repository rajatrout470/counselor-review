/**
 * Runs before the first paint, so a dark page never flashes white. It reads the
 * cookie that setTheme saves. In its own file because the layout, which runs on
 * the server, can't import the hooks in theme.ts.
 */
export const THEME_SCRIPT = `if(/(^|; )theme=dark/.test(document.cookie))document.documentElement.dataset.theme="dark"`;
