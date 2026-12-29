import {
  createRootRoute,
  createRoute,
  createRouter,
  lazyRouteComponent,
  redirect,
} from '@tanstack/react-router';
import App from './App';
import { isTrackSlug } from './data/codelingo/track-slugs';
import { loadProblem } from './data/problems';
import { PROBLEMSET_PATH } from './paths';
import { parseListSearch, parseProblemFilters } from './components/problem-filters';
import { colors } from './theme';

/**
 * Each page is split into its own chunk: the problemset never loads the
 * editor's CodeMirror/engine code, and the workspace only loads the page data
 * when a problem is opened.
 */
const ProblemsPage = lazyRouteComponent(() => import('./components/ProblemsPage'));
const ProblemWorkspaceRoute = lazyRouteComponent(
  () => import('./components/ProblemWorkspace'),
  'ProblemWorkspaceRoute',
);
const LearnHubPage = lazyRouteComponent(() => import('./components/LearnHubPage'), 'LearnHubPage');
const LessonBrowserPage = lazyRouteComponent(
  () => import('./components/LessonBrowserPage'),
  'LessonBrowserPage',
);
const LessonPage = lazyRouteComponent(() => import('./components/LessonPage'), 'LessonPage');
const CodeLingoPage = lazyRouteComponent(() => import('./components/CodeLingoPage'), 'CodeLingoPage');
const CodeLingoLesson = lazyRouteComponent(
  () => import('./components/CodeLingoLesson'),
  'CodeLingoLessonPage',
);
const CodeLingoTrackPage = lazyRouteComponent(
  () => import('./components/CodeLingo'),
  'CodeLingoTrackPage',
);
const DsaBrowserPage = lazyRouteComponent(() => import('./components/DsaBrowserPage'), 'DsaBrowserPage');
const DsaWorkspacePage = lazyRouteComponent(() => import('./components/DsaWorkspacePage'), 'DsaWorkspace');
const NotesPage = lazyRouteComponent(() => import('./components/NotesPage'));
const BookmarksPage = lazyRouteComponent(() => import('./components/BookmarksPage'));

const rootRoute = createRootRoute({ component: App });

/** Sends the browser to the problemset page, replacing the current entry. */
function toProblemset(): never {
  throw redirect({ href: PROBLEMSET_PATH, replace: true });
}

/** `/` is not a page of its own: the problemset page owns the home screen. */
const indexRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/',
  beforeLoad: toProblemset,
});

const problemsetRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/problemset',
  component: ProblemsPage,
  validateSearch: parseProblemFilters,
// No trailing-slash redirect here: `trailingSlash: 'never'` never normalizes
// an incoming URL, and `commitLocation` treats `/problemset/` and
// `/problemset` as the same location, so a redirect between them re-runs the
// same lane forever. Startup normalization (below) strips the slash instead;
// route matching tolerates it either way.
});

/**
 * The problem shell loads in the route loader, not in an effect: the loader
 * is awaited by `router.load()` on both the server and the client, so the
 * build-time prerender can render the statement into static HTML and the
 * browser hydrates it without a loading frame (see scripts/prerender.mjs).
 */
const problemRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/problems/$slug',
  loader: ({ params }) => loadProblem(params.slug),
});

/** A problem URL always names its panel tab, so `/problems/<slug>` redirects. */
const problemIndexRoute = createRoute({
  getParentRoute: () => problemRoute,
  path: '/',
  beforeLoad: ({ params }) => {
    throw redirect({
      to: '/problems/$slug/$tab',
      params: { slug: params.slug, tab: 'description' },
      replace: true,
    });
  },
});

const problemTabRoute = createRoute({
  getParentRoute: () => problemRoute,
  path: '$tab',
  component: ProblemWorkspaceRoute,
  // The workspace drawer's filters live on the problem URL.
  validateSearch: parseProblemFilters,
});

const problemSolutionRoute = createRoute({
  getParentRoute: () => problemRoute,
  path: 'solutions/$language',
  component: ProblemWorkspaceRoute,
  validateSearch: parseProblemFilters,
});

const learnRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/learning',
  component: LearnHubPage,
});

const learnLessonsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/learning/lessons',
  component: LessonBrowserPage,
  validateSearch: parseListSearch,
});

const learnCodeLingoRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/learning/courses',
  component: CodeLingoPage,
});

const learnCodeLingoLessonRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/learning/courses/$lessonId',
  component: CodeLingoParamRoute,
});

const learnLessonRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/learning/lessons/$slug',
  component: LessonRoute,
});

const learnDsaRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/learning/dsa',
  component: DsaBrowserPage,
  validateSearch: parseListSearch,
});

const learnDsaStructureRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/learning/dsa/$structureId',
  component: DsaStructureRoute,
});

const notesRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/notes',
  component: NotesPage,
  validateSearch: parseListSearch,
});

const bookmarksRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/bookmarks',
  component: BookmarksPage,
  validateSearch: parseListSearch,
});

/** Any other path falls back to the problemset page. */
const catchAllRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/$',
  beforeLoad: toProblemset,
});

/** One lesson, addressed by its URL slug. */
function LessonRoute() {
  const { slug } = learnLessonRoute.useParams();
  return <LessonPage slug={slug} />;
}

/** One CodeLingo lesson, addressed by its flat lesson id. */
function CodeLingoLessonRoute() {
  const { lessonId } = learnCodeLingoLessonRoute.useParams();
  return <CodeLingoLesson lessonId={lessonId} />;
}

/** One DSA structure, addressed by its catalogue id. */
function DsaStructureRoute() {
  const { structureId } = learnDsaStructureRoute.useParams();
  return <DsaWorkspacePage structureId={structureId} />;
}

/** `/learning/courses/<param>`: a track slug opens the track path, else a lesson. */
function CodeLingoParamRoute() {
  const { lessonId } = learnCodeLingoLessonRoute.useParams();
  if (isTrackSlug(lessonId)) return <CodeLingoTrackPage slug={lessonId} />;
  return <CodeLingoLessonRoute />;
}

const routeTree = rootRoute.addChildren([
  indexRoute,
  problemsetRoute,
  problemRoute.addChildren([problemIndexRoute, problemTabRoute, problemSolutionRoute]),
  learnRoute,
  learnCodeLingoRoute,
  learnCodeLingoLessonRoute,
  learnLessonsRoute,
  learnLessonRoute,
  learnDsaRoute,
  learnDsaStructureRoute,
  notesRoute,
  bookmarksRoute,
  catchAllRoute,
]);

/**
 * Builds the app router. The prerender step passes a memory history pinned to
 * the prerendered path; the browser app uses the default history.
 */
/**
 * Strips a trailing slash from the address bar before the router reads it.
 * Older links and directory-style host paths carry one; the router only
 * governs slashes on links it generates, and a `/problemset/` -> `/problemset`
 * redirect would loop (see the note on problemsetRoute). Runs in the browser
 * only: the prerender step builds the router in Node with a memory history.
 */
function normalizeTrailingSlash(): void {
  if (typeof window === 'undefined' || !window.location) return;
  const { pathname, search, hash } = window.location;
  if (pathname.length <= 1 || !pathname.endsWith('/')) return;
  const clean = pathname.replace(/\/+$/, '') || '/';
  window.history.replaceState(window.history.state, '', `${clean}${search}${hash}`);
}

export function createAppRouter(options: Parameters<typeof createRouter>[0] = {}) {
  normalizeTrailingSlash();
  return createRouter({
    routeTree,
    // No route keeps a trailing slash: `/problemset`, not `/problemset/`.
    trailingSlash: 'never',
    defaultPendingComponent: PendingPage,
    ...options,
  });
}

export const router = createAppRouter();

/** Shown while a page's chunk loads; the pages themselves render in one frame. */
function PendingPage() {
  return (
    <div style={{ display: 'grid', placeItems: 'center', height: '100%', color: colors.textMuted }}>
      Loading…
    </div>
  );
}

declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router;
  }
}
