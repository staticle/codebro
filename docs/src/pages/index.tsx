import Layout from '@theme/Layout';
import Link from '@docusaurus/Link';
import type {ReactNode} from 'react';

function Feature({title, to, children}: {title: string; to: string; children: ReactNode}) {
  return (
    <Link to={to} className="feature-card" style={{textDecoration: 'none'}}>
      <h3>{title}</h3>
      <p style={{margin: 0, opacity: 0.85}}>{children}</p>
    </Link>
  );
}

export default function Home(): ReactNode {
  return (
    <Layout
      title="In-browser coding-practice IDE"
      description="codebro documentation: driver SDK, languages, problems, debugging and deployment.">
      <header className="hero hero--primary">
        <div className="container">
          <h1 className="hero__title">codebro</h1>
          <p className="hero__subtitle" style={{fontSize: '1.3rem', maxWidth: 640}}>
            An in-browser coding-practice IDE: LeetCode-style problems, a CodeMirror 6 editor,
            multi-language in-browser execution and VSCode-style debugging. Every runtime,
            language server and debugger runs in WebAssembly inside the tab.
          </p>
          <Link to="/docs/getting-started/introduction" className="button button--secondary button--lg">
            Read the docs
          </Link>
        </div>
      </header>
      <main className="container">
        <div className="feature-grid">
          <Feature title="Driver SDK" to="/docs/sdk/">
            One schema for types, stdin, value coercion, literals and entry points across 19
            languages.
          </Feature>
          <Feature title="Languages" to="/docs/languages/">
            How every language runs on a wasm runtime, and how to add a new one.
          </Feature>
          <Feature title="Problems" to="/docs/problems/">
            The problem JSON format, test cases and the ingestion pipeline.
          </Feature>
          <Feature title="Debugging" to="/docs/debugging/dap">
            DAP debuggers and LSP language servers, all in workers.
          </Feature>
          <Feature title="Developer" to="/docs/developer/architecture">
            Architecture, verification gates and the command reference.
          </Feature>
          <Feature title="Deployment" to="/docs/deployment/">
            GitHub Pages, Netlify and shipping the wasm runtimes.
          </Feature>
        </div>
      </main>
    </Layout>
  );
}