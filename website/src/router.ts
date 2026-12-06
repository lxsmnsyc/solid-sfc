/**
 * A small router on the History API. The server reads the path from the
 * request it renders. In the browser, links within the site change the path
 * without a page load.
 */
import { createSignal } from 'solid-js';
import { getRequestEvent, isServer } from '@solidjs/web';

const base = import.meta.env.BASE_URL;

/** The path of a URL within the site, such as `/docs/markup`, without a trailing slash. */
function toSitePath(pathname: string): string {
  const local = pathname.startsWith(base) ? `/${pathname.slice(base.length)}` : pathname;
  const clean = local.replace(/(?:\/index)?\.html$/, '');
  return clean.length > 1 ? clean.replace(/\/$/, '') : '/';
}

const [clientPath, setClientPath] = createSignal(isServer ? '/' : toSitePath(location.pathname));

/** The path of the page within the site, such as `/docs/markup`. */
export function path(): string {
  if (isServer) {
    const request = getRequestEvent()?.request;
    return request ? toSitePath(new URL(request.url).pathname) : '/';
  }
  return clientPath();
}

/** The URL of a page of the site, from its path. */
export function href(to: string): string {
  return base + to.replace(/^\//, '');
}

function scrollToHash(): void {
  const target = location.hash
    ? document.getElementById(decodeURIComponent(location.hash.slice(1)))
    : null;
  if (target) {
    target.scrollIntoView();
  } else {
    window.scrollTo(0, 0);
  }
}

export function navigate(url: string): void {
  const before = location.pathname;
  history.pushState(null, '', url);
  setClientPath(toSitePath(location.pathname));
  // The new page renders first.
  requestAnimationFrame(() => {
    if (location.pathname !== before || location.hash) {
      scrollToHash();
    }
  });
}

function listen(): void {
  addEventListener('popstate', () => setClientPath(toSitePath(location.pathname)));

  document.addEventListener('click', (event) => {
    const link = (event.target as Element | null)?.closest('a');
    if (
      !link ||
      event.defaultPrevented ||
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      link.target ||
      link.origin !== location.origin ||
      !link.pathname.startsWith(base) ||
      // A link to a part of this page, such as the skip link, is left to the
      // browser, which also moves focus to the target.
      (link.hash && link.pathname === location.pathname && link.search === location.search)
    ) {
      return;
    }
    event.preventDefault();
    navigate(link.pathname + link.search + link.hash);
  });
}

if (!isServer) {
  listen();
}
