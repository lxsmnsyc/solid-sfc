import type { JSX } from '@solidjs/web';

// Sets the saved theme before the first paint, so a page never flashes the
// other one. Without a saved theme, the page follows the system.
const THEME_SCRIPT =
  "try{var t=localStorage.getItem('theme');if(t==='light'||t==='dark')document.documentElement.dataset.theme=t}catch(e){}";

/**
 * The inline theme script for the head. It is a TSX component because a
 * `.solid` file only has `<script>` blocks at its top level.
 */
export default function ThemeScript(): JSX.Element {
  return <script innerHTML={THEME_SCRIPT} />;
}
