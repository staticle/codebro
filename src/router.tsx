import {
  createRootRoute,
  createRoute,
  createRouter,
  lazyRouteComponent,
  redirect,
  useParams,
} from '@tanstack/react-router';
import App from './App';
import { PROBLEMSET_PATH } from './paths';
import { colors } from './theme';

/**
 * Each page is split into its own chunk: the problemset never loads the
 * editor's CodeMirror/engine code, and the workspace only loads the page data
 * when a problem is opened.
 */
const ProblemsPage = lazyRouteComponent(() => import('./components/ProblemsPage'));
const ProblemWorkspace = lazyRouteComponent(
  () => import('./components/ProblemWorkspace'),
  'ProblemWorkspace',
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

const problemRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/problems/$slug',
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
  component: ProblemPage,
});

const problemSolutionRoute = createRoute({
  getParentRoute: () => problemRoute,
  path: 'solutions/$language',
  component: ProblemPage,
});

const learnRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/learn',
  component: LearnHubPage,
});

const learnProRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/learn/pro',
  component: ProBrowserPage,
});

const learnCodeLingoRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/learn/codelingo',
  component: CodeLingoPage,
});

const learnCodeLingoLessonRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/learn/codelingo/$lessonId',
  component: CodeLingoLessonRoute,
});

const learnProLessonRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/learn/pro/$slug',
  component: ProLessonRoute,
});

const learnUltraRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/learn/ultra',
  component: UltraBrowserPage,
});

const learnUltraProblemRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/learn/ultra/$slug',
  component: UltraProblemRoute,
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

/**
 * The workspace for every `/problems/<slug>/...` URL. Both the tab route and
 * the solutions-language route render this same component, so canonicalizing
 * `/solutions` to `/solutions/<language>` does not remount the editor.
 *
 * A stale or hand-edited slug is checked in the lazy workspace module (which
 * already carries the problem index) instead of pulling the index into the
 * entry chunk just to validate the URL.
 */
function ProblemPage() {
  const { slug, tab, language } = useParams({ strict: false }) as {
    slug: string;
    tab?: string;
    language?: string;
  };
  return (
    <ProblemWorkspace
      slug={slug}
      tab={tab ?? (language ? 'solutions' : 'description')}
      solutionLanguage={language}
    />
  );
}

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

/** The Ultra sheet opens the same workspace, but keeps the learning URL. */
function UltraProblemRoute() {
  const { slug } = learnUltraProblemRoute.useParams();
  return <ProblemWorkspace slug={slug} backTo="/learn/ultra" />;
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
