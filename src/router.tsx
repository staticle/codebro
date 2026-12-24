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
const UltraProblemWorkspaceRoute = lazyRouteComponent(
  () => import('./components/ProblemWorkspace'),
  'UltraProblemWorkspaceRoute',
);
const LearnHubPage = lazyRouteComponent(() => import('./components/LearnPage'), 'LearnHubPage');
const ProBrowserPage = lazyRouteComponent(() => import('./components/LearnPage'), 'ProBrowserPage');
const ProLesson = lazyRouteComponent(() => import('./components/LearnPage'), 'ProLesson');
const UltraBrowserPage = lazyRouteComponent(() => import('./components/LearnPage'), 'UltraBrowserPage');
const CodeLingoPage = lazyRouteComponent(() => import('./components/LearnPage'), 'CodeLingoPage');
const CodeLingoLesson = lazyRouteComponent(
  () => import('./components/CodeLingoLesson'),
  'CodeLingoLessonPage',
);
const CodeLingoTrackPage = lazyRouteComponent(
  () => import('./components/CodeLingo'),
  'CodeLingoTrackPage',
);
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
});

const problemSolutionRoute = createRoute({
  getParentRoute: () => problemRoute,
  path: 'solutions/$language',
  component: ProblemWorkspaceRoute,
});

const learnRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/learning',
  component: LearnHubPage,
});

const learnProRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/learning/lessons',
  component: ProBrowserPage,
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

const learnProLessonRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/learning/lessons/$slug',
  component: ProLessonRoute,
});

const learnUltraRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/learning/library',
  component: UltraBrowserPage,
});

const learnUltraProblemRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/learning/library/$slug',
  loader: ({ params }) => loadProblem(params.slug),
  component: UltraProblemWorkspaceRoute,
});

const notesRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/notes',
  component: NotesPage,
});

const bookmarksRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/bookmarks',
  component: BookmarksPage,
});

/** Any other path falls back to the problemset page. */
const catchAllRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/$',
  beforeLoad: toProblemset,
});

/** One Pro lesson, addressed by its URL slug. */
function ProLessonRoute() {
  const { slug } = learnProLessonRoute.useParams();
  return <ProLesson slug={slug} />;
}

/** One CodeLingo lesson, addressed by its flat lesson id. */
function CodeLingoLessonRoute() {
  const { lessonId } = learnCodeLingoLessonRoute.useParams();
  return <CodeLingoLesson lessonId={lessonId} />;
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
  learnProRoute,
  learnProLessonRoute,
  learnUltraRoute,
  learnUltraProblemRoute,
  notesRoute,
  bookmarksRoute,
  catchAllRoute,
]);

/**
 * Builds the app router. The prerender step passes a memory history pinned to
 * the prerendered path; the browser app uses the default history.
 */
export function createAppRouter(options: Parameters<typeof createRouter>[0] = {}) {
  return createRouter({
    routeTree,
    // `/problemset/` keeps its trailing slash while problem URLs stay
    // `/problems/<slug>`.
    trailingSlash: 'preserve',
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
