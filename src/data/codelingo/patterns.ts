/**
 * The CodeLingo Engineering track: design patterns as small TypeScript
 * implementations. Static content, like the DSA roadmap.
 */
import type { CodeLingoUnit } from '../../learn/codelingo';

const UNITS: CodeLingoUnit[] = [
  {
    id: 'design-patterns',
    title: 'Design Patterns',
    description: 'Creational, structural and behavioral patterns with small TypeScript implementations.',
    color: '#7c5cff',
    lessons: [
      {
        id: 'patterns-creational',
        title: 'Creational patterns',
        challenges: [
          {
            id: 'patterns-creational:1',
            type: 'select',
            question: 'What does this prototype clone print?',
            code: `interface Cloneable<T> {
  clone(): T;
}

class Note implements Cloneable<Note> {
  title: string;
  tags: string[];

  constructor(title: string, tags: string[]) {
    this.title = title;
    this.tags = tags;
  }

  clone(): Note {
    return new Note(this.title, [...this.tags]);
  }
}

const original = new Note('notes', ['a']);
const copy = original.clone();
copy.tags.push('b');
console.log(original.tags.length, copy.tags.length);`,
            options: [
              { id: 'a', text: '1 2', mono: true },
              { id: 'b', text: '2 2', mono: true },
              { id: 'c', text: '1 1', mono: true },
              { id: 'd', text: '2 1', mono: true },
            ],
            correctOption: 'a',
            explanation: '`clone` builds a new Note and copies the tags array, so pushing to the copy leaves the original untouched; a shallow `{ ...this }` would share the array and print `2 2`.',
          },
          {
            id: 'patterns-creational:2',
            type: 'assist',
            question: 'A UI toolkit must create a matching button and checkbox for a theme, and widgets from different themes must never mix. Which pattern fits?',
            options: [
              { id: 'a', text: 'Abstract factory: one factory per theme creates the whole family' },
              { id: 'b', text: 'Factory method: one overridable method per product' },
              { id: 'c', text: 'Builder: assemble the widgets step by step' },
              { id: 'd', text: 'Singleton: one shared widget instance' },
            ],
            correctOption: 'a',
            explanation: 'An abstract factory groups related products into a family; a factory method only decides one product, so nothing stops a light button from pairing with a dark checkbox.',
          },
          {
            id: 'patterns-creational:3',
            type: 'select',
            question: 'What does this fluent builder print?',
            code: `class QueryBuilder {
  private parts: string[] = [];

  select(...columns: string[]): this {
    this.parts.push('SELECT ' + columns.join(', '));
    return this;
  }

  from(table: string): this {
    this.parts.push('FROM ' + table);
    return this;
  }

  build(): string {
    return this.parts.join(' ');
  }
}

const query = new QueryBuilder().select('id', 'name').from('users').build();
console.log(query);`,
            options: [
              { id: 'a', text: 'SELECT id, name FROM users', mono: true },
              { id: 'b', text: 'FROM users SELECT id, name', mono: true },
              { id: 'c', text: 'SELECT id,name FROM users', mono: true },
              { id: 'd', text: 'SELECT id, name', mono: true },
            ],
            correctOption: 'a',
            explanation: 'Each method appends its clause and returns `this`, so the calls chain and `build()` joins the parts in call order.',
          },
          {
            id: 'patterns-creational:4',
            type: 'assist',
            question: 'A lazy singleton runs `if (!instance) instance = new Service()` and two async callers interleave before the first assignment completes. What is the correct fix?',
            options: [
              { id: 'a', text: 'Guard creation atomically: a lock, or eager/module-level initialization' },
              { id: 'b', text: 'Check `instance` again after creating it' },
              { id: 'c', text: 'Make the constructor public' },
              { id: 'd', text: 'Store the instance in a local variable' },
            ],
            correctOption: 'a',
            explanation: 'Check-then-act is a race: both callers can see the empty slot and construct two instances, so creation must happen once behind a lock or at module load. Singletons also hide dependencies, so injecting the instance keeps tests substitutable.',
          },
        ],
      },
      {
        id: 'patterns-structural',
        title: 'Structural patterns',
        challenges: [
          {
            id: 'patterns-structural:1',
            type: 'select',
            question: 'What does the decorated notifier print?',
            code: `interface Notifier {
  send(message: string): string;
}

class EmailNotifier implements Notifier {
  send(message: string): string {
    return 'email: ' + message;
  }
}

class SlackDecorator implements Notifier {
  private inner: Notifier;

  constructor(inner: Notifier) {
    this.inner = inner;
  }

  send(message: string): string {
    return this.inner.send(message) + ' | slack: ' + message;
  }
}

const notifier = new SlackDecorator(new EmailNotifier());
console.log(notifier.send('deploy'));`,
            options: [
              { id: 'a', text: 'email: deploy | slack: deploy', mono: true },
              { id: 'b', text: 'slack: deploy | email: deploy', mono: true },
              { id: 'c', text: 'email: deploy', mono: true },
              { id: 'd', text: 'slack: deploy', mono: true },
            ],
            correctOption: 'a',
            explanation: '`SlackDecorator` implements the same `Notifier` interface and forwards to the wrapped object, adding its own text around the call.',
          },
          {
            id: 'patterns-structural:2',
            type: 'assist',
            question: 'A new `print(text: string)` interface must drive a legacy `printLegacy(lines: string[])` API. Which pattern is this?',
            options: [
              { id: 'a', text: 'Adapter: translate the new call into the legacy one' },
              { id: 'b', text: 'Decorator: add behavior while keeping the interface' },
              { id: 'c', text: 'Facade: simplify a subsystem' },
              { id: 'd', text: 'Composite: treat many objects as one' },
            ],
            correctOption: 'a',
            explanation: 'An adapter converts one interface into another; a decorator would keep the same interface, and a facade would hide several classes behind a simpler API.',
          },
          {
            id: 'patterns-structural:3',
            type: 'select',
            question: 'What does the facade print?',
            code: `class VideoProcessor {
  encode(file: string): string {
    return 'encoded ' + file;
  }
}

class AudioProcessor {
  encode(file: string): string {
    return 'audio ' + file;
  }
}

class Uploader {
  upload(file: string): string {
    return 'uploaded ' + file;
  }
}

class ExportFacade {
  private video = new VideoProcessor();
  private audio = new AudioProcessor();
  private uploader = new Uploader();

  export(file: string): string[] {
    return [
      this.video.encode(file),
      this.audio.encode(file),
      this.uploader.upload(file),
    ];
  }
}

console.log(new ExportFacade().export('clip.mp4').join('; '));`,
            options: [
              { id: 'a', text: 'encoded clip.mp4; audio clip.mp4; uploaded clip.mp4', mono: true },
              { id: 'b', text: 'encoded clip.mp4; uploaded clip.mp4', mono: true },
              { id: 'c', text: 'audio clip.mp4; uploaded clip.mp4', mono: true },
              { id: 'd', text: 'encoded clip.mp4; audio clip.mp4', mono: true },
            ],
            correctOption: 'a',
            explanation: 'The facade runs the three subsystem calls in order behind one `export` method, so callers no longer coordinate the processors themselves.',
          },
          {
            id: 'patterns-structural:4',
            type: 'assist',
            question: 'Three wrappers share the same interface: one caches network reads, one logs calls, one treats a tree of objects as a single object. Which mapping is correct?',
            options: [
              { id: 'a', text: 'Proxy caches, decorator logs, composite aggregates' },
              { id: 'b', text: 'Proxy logs, decorator aggregates, composite caches' },
              { id: 'c', text: 'Decorator caches, composite logs, proxy aggregates' },
              { id: 'd', text: 'Composite caches, proxy logs, decorator aggregates' },
            ],
            correctOption: 'a',
            explanation: 'A proxy controls access to its subject (caching, lazy loading), a decorator adds behavior, and a composite makes a group behave like one instance.',
          },
        ],
      },
      {
        id: 'patterns-behavioral',
        title: 'Behavioral patterns',
        challenges: [
          {
            id: 'patterns-behavioral:1',
            type: 'select',
            question: 'What does this subject print?',
            code: `type Listener = (value: number) => void;

class Subject {
  private listeners: Listener[] = [];

  subscribe(listener: Listener): () => void {
    this.listeners.push(listener);
    return () => {
      const index = this.listeners.indexOf(listener);
      if (index !== -1) this.listeners.splice(index, 1);
    };
  }

  notify(value: number): void {
    for (const listener of [...this.listeners]) listener(value);
  }
}

const subject = new Subject();
const seen: string[] = [];
const unsubscribe = subject.subscribe((value) => seen.push('a' + value));
subject.subscribe((value) => {
  seen.push('b' + value);
  unsubscribe();
});
subject.subscribe((value) => seen.push('c' + value));
subject.notify(1);
subject.notify(2);
console.log(seen.join(','));`,
            options: [
              { id: 'a', text: 'a1,b1,c1,b2,c2', mono: true },
              { id: 'b', text: 'a1,b1,b2,c2', mono: true },
              { id: 'c', text: 'a1,b1,c1', mono: true },
              { id: 'd', text: 'a1,b1,c1,b2', mono: true },
            ],
            correctOption: 'a',
            explanation: '`notify` iterates a copy, so removing a listener mid-loop cannot shift the live array under the iterator; iterating the live array would skip `c` and print `a1,b1,b2,c2`.',
          },
          {
            id: 'patterns-behavioral:2',
            type: 'assist',
            question: 'Checkout grows one `if (country === ...)` branch for every new tax rule. Which refactor is the strategy pattern?',
            options: [
              { id: 'a', text: 'Inject a `TaxStrategy` interface with one implementation per country' },
              { id: 'b', text: 'Add more `else if` branches to the same method' },
              { id: 'c', text: 'Make the checkout class a singleton' },
              { id: 'd', text: 'Wrap the country string in an adapter' },
            ],
            correctOption: 'a',
            explanation: 'Strategy extracts interchangeable algorithms behind one interface, so checkout calls `tax()` without knowing the country. A template method would instead keep the algorithm in a base class and vary only its steps.',
          },
          {
            id: 'patterns-behavioral:3',
            type: 'select',
            question: 'What does the editor print after two runs and one undo?',
            code: `interface Command {
  execute(): void;
  undo(): void;
}

class Editor {
  text = '';

  run(command: Command): void {
    command.execute();
  }
}

class Append implements Command {
  private editor: Editor;
  private text: string;

  constructor(editor: Editor, text: string) {
    this.editor = editor;
    this.text = text;
  }

  execute(): void {
    this.editor.text += this.text;
  }

  undo(): void {
    this.editor.text = this.editor.text.slice(0, -this.text.length);
  }
}

const editor = new Editor();
const append = new Append(editor, 'hello');
editor.run(append);
editor.run(append);
append.undo();
console.log(editor.text);`,
            options: [
              { id: 'a', text: 'hello', mono: true },
              { id: 'b', text: 'hellohello', mono: true },
              { id: 'c', text: 'hell', mono: true },
              { id: 'd', text: 'h', mono: true },
            ],
            correctOption: 'a',
            explanation: 'The invoker only calls `execute()`; the command holds the receiver and payload, so `undo()` removes exactly what it appended. Two runs append twice and one undo removes one copy.',
          },
          {
            id: 'patterns-behavioral:4',
            type: 'assist',
            question: 'A vending machine accepts coins when idle, rejects them while dispensing, and refuses selection when out of stock. Which pattern models the changing behavior and transitions?',
            options: [
              { id: 'a', text: 'State: each state object handles events and returns the next state' },
              { id: 'b', text: 'Strategy: the client picks one algorithm once' },
              { id: 'c', text: 'Template method: a base class fixes the steps' },
              { id: 'd', text: 'Iterator: the machine yields items one by one' },
            ],
            correctOption: 'a',
            explanation: 'A state machine makes transitions explicit: the current state decides both the response and what comes next, while a strategy is chosen once and does not transition itself.',
          },
        ],
      },
    ],
  },
];

/** The Engineering track's design-pattern unit, in learning order. */
export const DESIGN_PATTERN_UNITS: CodeLingoUnit[] = UNITS;
