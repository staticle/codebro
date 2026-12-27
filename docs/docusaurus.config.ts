import type {Config} from '@docusaurus/types';
import type * as Preset from '@docusaurus/preset-classic';
import {themes as prismThemes} from 'prism-react-renderer';

const config: Config = {
  title: 'codebro',
  tagline: 'In-browser coding-practice IDE',
  // Defaults target the user-site codebro.github.io; the docs workflow overrides
  // these for project-page deploys (e.g. staticle.github.io/codebro).
  url: process.env.DOCS_URL ?? 'https://codebro.github.io',
  baseUrl: process.env.DOCS_BASE_URL ?? '/',
  onBrokenLinks: 'throw',
  favicon: 'img/favicon.svg',
  markdown: {
    hooks: {
      onBrokenMarkdownLinks: 'warn',
    },
  },
  i18n: {
    defaultLocale: 'en',
    locales: ['en'],
  },

  presets: [
    [
      'classic',
      {
        docs: {
          sidebarPath: './sidebars.ts',
        },
        theme: {
          customCss: './src/css/custom.css',
        },
      } satisfies Preset.Options,
    ],
  ],

  // Local (indexed at build time) search: the site is static and must not
  // call a backend, so no hosted search service is used. This belongs in
  // `plugins`, not `presets` — preset entries are dropped unless they return
  // `{plugins, themes}`. The plugin wraps every non-array option in a list,
  // so the four it maps over must all be passed explicitly.
  plugins: [
    [
      '@easyops-cn/docusaurus-search-local',
      {
        hashed: true,
        indexDocs: true,
        indexBlog: false,
        docsRouteBasePath: '/docs',
        blogRouteBasePath: '/blog',
        docsDir: 'docs',
        blogDir: 'blog',
        language: ['en'],
        highlightSearchTermsOnTargetPage: true,
        searchResultLimits: 8,
        searchResultContextMaxLength: 60,
      },
    ],
  ],

  themeConfig: {
    navbar: {
      title: 'codebro',
      logo: {
        alt: 'codebro logo',
        src: 'img/favicon.svg',
        srcDark: 'img/favicon-dark.svg',
        height: 26,
        width: 26,
      },
      items: [
        {
          type: 'docSidebar',
          sidebarId: 'main',
          position: 'left',
          label: 'Docs',
        },
        {
          type: 'dropdown',
          label: 'Guides',
          position: 'left',
          items: [
            {to: '/docs/getting-started/introduction', label: 'Getting started'},
            {to: '/docs/languages', label: 'Languages'},
            {to: '/docs/problems', label: 'Problems'},
            {to: '/docs/sdk', label: 'Driver SDK'},
            {to: '/docs/debugging/dap', label: 'Debugging'},
            {to: '/docs/developer/architecture', label: 'Developer'},
            {to: '/docs/deployment', label: 'Deployment'},
            {to: '/docs/releases', label: 'Releases'},
          ],
        },
        {
          href: 'https://codebro-270.netlify.app',
          label: 'Try the app',
          position: 'right',
        },
        {
          href: 'https://github.com/staticle/codebro',
          label: 'GitHub',
          position: 'right',
        },
      ],
    },
    footer: {
      style: 'dark',
      links: [
        {
          title: 'Docs',
          items: [
            {label: 'Introduction', to: '/docs/getting-started/introduction'},
            {label: 'Driver SDK', to: '/docs/sdk'},
            {label: 'Adding a language', to: '/docs/languages/adding-a-language'},
          ],
        },
        {
          title: 'Community',
          items: [
            {label: 'GitHub', href: 'https://github.com/staticle/codebro'},
            {label: 'Issues', href: 'https://github.com/staticle/codebro/issues'},
          ],
        },
      ],
      copyright: `Copyright © ${new Date().getFullYear()} codebro contributors. Built with Docusaurus.`,
    },
    prism: {
      theme: prismThemes.github,
      darkTheme: prismThemes.dracula,
      additionalLanguages: ['bash', 'json', 'typescript', 'java', 'kotlin', 'python', 'rust', 'go', 'c', 'cpp', 'csharp', 'ruby', 'php', 'swift'],
    },
  } satisfies Preset.ThemeConfig,
};

export default config;