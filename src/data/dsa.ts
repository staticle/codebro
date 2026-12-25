/** Lazy loader for DSA tutorial markdown, mirroring the lesson glob. */
const TUTORIALS = import.meta.glob('./dsa/tutorials/*.md', { query: '?raw', import: 'default' });

export function loadDsaTutorial(id: string): Promise<string> {
  const loader = TUTORIALS[`./dsa/tutorials/${id}.md`];
  return loader ? (loader() as Promise<string>) : Promise.resolve('');
}