/**
 * The pages of the site. The server renders each one, the build prerenders
 * them all, and the head of every page comes from its route.
 */
import { pages } from './docs.ts';

export interface Route {
  readonly id: 'home' | 'docs' | 'playground' | 'not-found';
  /** The path within the site, without a trailing slash, such as `/docs/markup`. */
  readonly path: string;
  readonly title: string;
  readonly description: string;
}

const DESCRIPTION =
  'Write the script, scoped styles and markup of a SolidJS 2.0 component in one .solid file.';

export const NOT_FOUND: Route = {
  id: 'not-found',
  path: '/404',
  title: 'Page not found | solid-sfc',
  description: 'There is no page at this address.',
};

/** Finds the route of a path, or the not-found route. */
export function findRoute(path: string): Route {
  if (path === '/') {
    return {
      id: 'home',
      path,
      title: 'solid-sfc: single-file components for SolidJS',
      description: DESCRIPTION,
    };
  }
  if (path === '/playground') {
    return {
      id: 'playground',
      path,
      title: 'Playground | solid-sfc',
      description: 'Compile and run .solid components in your browser.',
    };
  }
  if (path === '/docs' || path.startsWith('/docs/')) {
    const page = pages[path.replace(/^\/docs\/?/, '')];
    if (page) {
      return {
        id: 'docs',
        path,
        title: `${page.title} | solid-sfc`,
        description: page.description || DESCRIPTION,
      };
    }
  }
  return NOT_FOUND;
}
