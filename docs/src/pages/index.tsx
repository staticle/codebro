import Layout from '@theme/Layout';
import ThemedImage from '@theme/ThemedImage';
import useBaseUrl from '@docusaurus/useBaseUrl';
import Link from '@docusaurus/Link';
import type {ReactNode} from 'react';


const LINKS = {
  linkedin: 'https://www.linkedin.com/in/sanjampreet-singh-2024a5194',
  github: 'https://github.com/staticle/codebro',
  app: 'https://codebro-270.netlify.app',
};

function Feature({title, to, description}: {title: string; to: string; description: string}) {
  return (
    <Link to={to} className="feature-card">
      <h3>{title}</h3>
      <p>{description}</p>
    </Link>
  );
}

const FEATURES = [
  {
    title: 'Get started',
    to: '/docs/getting-started/quick-start',
    description: 'Install, ingest problems and run the app locally in a few commands.',
  },
  {
    title: 'Driver SDK',
    to: '/docs/sdk',
    description: 'One schema for types, stdin, literals, templates and entry points across 19 languages.',
  },
  {
    title: 'Languages',
    to: '/docs/languages',
    description: 'Wasm runtimes, LSP servers and debugger coverage, plus how to add a language.',
  },
  {
    title: 'Problems',
    to: '/docs/problems',
    description: 'Problem JSON format, test cases, ingestion and the LeetCode pipeline.',
  },
  {
    title: 'Debugging',
    to: '/docs/debugging/dap',
    description: 'DAP adapters and LSP servers running in workers inside the tab.',
  },
  {
    title: 'Deployment',
    to: '/docs/deployment',
    description: 'Static hosting, cross-origin isolation and shipping the wasm runtimes.',
  },
];

export default function Home(): ReactNode {
  return (
    <Layout
      title="In-browser coding-practice IDE"
      description="codebro documentation: quick start, driver SDK, languages, problems, debugging and deployment.">
      <header className="hero hero--primary">
        <div className="container">
          <h1 className="hero__title">
            <ThemedImage
              className="hero__logo"
              alt=""
              sources={{
                light: useBaseUrl('img/favicon.svg'),
                dark: useBaseUrl('img/favicon-dark.svg'),
              }}
              height={44}
              width={44}
            />
            codebro
          </h1>
          <p className="hero__subtitle">
            An in-browser coding-practice IDE: LeetCode-style problems, a CodeMirror 6 editor,
            19 language runtimes and VSCode-style debugging. Every runtime, language server and
            debugger runs in WebAssembly inside the tab — no backend, no code leaving your browser.
          </p>
          <div className="hero__actions">
            <Link to="/docs/getting-started/quick-start" className="button button--primary button--lg">
              Get started
            </Link>
            <Link to={LINKS.app} className="button button--secondary button--lg">
              Try the app
            </Link>
          </div>
        </div>
      </header>
      <main className="container docs-home">
        <div className="feature-grid">
          {FEATURES.map((feature) => (
            <Feature key={feature.title} {...feature} />
          ))}
        </div>
        <p className="docs-home__credit">
          Developed by{' '}
          <a href={LINKS.linkedin} target="_blank" rel="noopener noreferrer">
            Sanjampreet Singh
          </a>{' '}
          · <a href={LINKS.github} target="_blank" rel="noopener noreferrer">GitHub</a>
        </p>
      </main>
    </Layout>
  );
}
