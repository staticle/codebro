/**
 * CodeLingo engineering track: systems patterns and distributed algorithms.
 *
 * Static curriculum content in the Duolingo format: two units of three
 * lessons, each lesson a run of four multiple-choice challenges with small
 * TypeScript implementations. Progress is stored separately
 * (`../../learn/codelingo`). Unit order is the array order.
 */
import type { CodeLingoUnit } from '../../learn/codelingo';

export const SYSTEM_UNITS: CodeLingoUnit[] = [
  {
    id: 'systems-patterns',
    title: 'Systems Patterns',
    description: 'Pub/sub, sagas, resilience and consistency patterns implemented from scratch.',
    color: '#ff6d4d',
    lessons: [
      {
        id: 'systems-events',
        title: 'Events & pub/sub',
        challenges: [
          {
            id: 'systems-events:1',
            type: 'select',
            question: 'What does this log?',
            code: `type Handler = (value: number) => void;

class EventBus {
  private handlers = new Map<string, Set<Handler>>();

  on(event: string, handler: Handler): () => void {
    const set = this.handlers.get(event) ?? new Set();
    set.add(handler);
    this.handlers.set(event, set);
    return () => set.delete(handler);
  }

  emit(event: string, value: number): void {
    for (const handler of [...(this.handlers.get(event) ?? [])]) handler(value);
  }
}

function once(bus: EventBus, event: string, handler: Handler): void {
  const off = bus.on(event, (value) => {
    off();
    handler(value);
  });
}

const bus = new EventBus();
const seen: number[] = [];
once(bus, 'tick', (n) => seen.push(n));
bus.emit('tick', 1);
bus.emit('tick', 2);
console.log(seen.join(','));`,
            options: [
              { id: 'a', text: '1,2', mono: true },
              { id: 'b', text: '1', mono: true },
              { id: 'c', text: '2', mono: true },
              { id: 'd', text: '1,1', mono: true },
            ],
            correctOption: 'b',
            explanation: 'The once wrapper unsubscribes itself before calling the handler, so the second emit has no listener left.',
          },
          {
            id: 'systems-events:2',
            type: 'select',
            question: 'What does this log?',
            code: `type Handler = () => string;

class EventBus {
  private handlers = new Map<string, Set<Handler>>();

  on(event: string, handler: Handler): void {
    const set = this.handlers.get(event) ?? new Set();
    set.add(handler);
    this.handlers.set(event, set);
  }

  emit(event: string): string[] {
    const results: string[] = [];
    for (const handler of [...(this.handlers.get(event) ?? [])]) {
      try {
        results.push(handler());
      } catch (error) {
        results.push('error:' + (error as Error).message);
      }
    }
    return results;
  }
}

const bus = new EventBus();
bus.on('job', () => 'first');
bus.on('job', () => {
  throw new Error('boom');
});
bus.on('job', () => 'third');
console.log(bus.emit('job').join(','));`,
            options: [
              { id: 'a', text: 'first,error:boom,third', mono: true },
              { id: 'b', text: 'first', mono: true },
              { id: 'c', text: 'first,third', mono: true },
              { id: 'd', text: 'error:boom', mono: true },
            ],
            correctOption: 'a',
            explanation: 'Each listener runs inside try/catch, so a throwing listener is recorded but does not stop the ones after it.',
          },
          {
            id: 'systems-events:3',
            type: 'assist',
            question: 'A consumer handles a message, crashes before acknowledging it, and the broker redelivers it. What delivery guarantee is this, and what must the consumer do?',
            options: [
              { id: 'a', text: 'At-least-once delivery; processing must be idempotent' },
              { id: 'b', text: 'Exactly-once delivery; nothing else is needed' },
              { id: 'c', text: 'At-most-once delivery; the message is lost' },
              { id: 'd', text: 'Ordered delivery; messages can never repeat' },
            ],
            correctOption: 'a',
            explanation: 'Redelivery is at-least-once, so duplicates are expected; an idempotency key or dedupe store makes the second attempt a no-op.',
          },
          {
            id: 'systems-events:4',
            type: 'assist',
            question: 'A publisher produces 10k events/s but one subscriber can only handle 1k/s. Which approach applies backpressure without losing events?',
            options: [
              { id: 'a', text: 'A bounded queue that blocks or slows the publisher when full' },
              { id: 'b', text: 'An unbounded queue that grows until memory runs out' },
              { id: 'c', text: 'Drop every event above the limit' },
              { id: 'd', text: 'Retry each event until the subscriber catches up' },
            ],
            correctOption: 'a',
            explanation: 'A bounded buffer pushes the mismatch back to the producer; an unbounded one turns overload into an out-of-memory crash, and dropping loses data.',
          },
        ],
      },
      {
        id: 'systems-consistency',
        title: 'Consistency & sagas',
        challenges: [
          {
            id: 'systems-consistency:1',
            type: 'select',
            question: 'What does this log?',
            code: `type Step = { run: () => void; undo: () => void };

const log: string[] = [];

const steps: Step[] = [
  { run: () => log.push('charge'), undo: () => log.push('refund') },
  { run: () => log.push('reserve'), undo: () => log.push('release') },
  {
    run: () => {
      throw new Error('ship failed');
    },
    undo: () => log.push('cancel-ship'),
  },
];

function runSaga(steps: Step[]): void {
  const done: Step[] = [];
  try {
    for (const step of steps) {
      step.run();
      done.push(step);
    }
  } catch {
    for (const step of done.reverse()) step.undo();
  }
}

runSaga(steps);
console.log(log.join(','));`,
            options: [
              { id: 'a', text: 'charge,reserve,release,refund', mono: true },
              { id: 'b', text: 'charge,reserve,refund,release', mono: true },
              { id: 'c', text: 'charge,reserve', mono: true },
              { id: 'd', text: 'charge,reserve,cancel-ship,release,refund', mono: true },
            ],
            correctOption: 'a',
            explanation: 'Completed steps are compensated in reverse order; the failed step threw before it was recorded, so its undo never runs.',
          },
          {
            id: 'systems-consistency:2',
            type: 'select',
            question: 'The same idempotency key is retried with a different amount. What does the second call return?',
            code: `class PaymentService {
  private receipts = new Map<string, string>();

  pay(idempotencyKey: string, amount: number): string {
    const existing = this.receipts.get(idempotencyKey);
    if (existing !== undefined) return existing;
    const receipt = 'charged ' + amount + ' for ' + idempotencyKey;
    this.receipts.set(idempotencyKey, receipt);
    return receipt;
  }
}

const payments = new PaymentService();
console.log(payments.pay('order-7', 20));
console.log(payments.pay('order-7', 99));`,
            options: [
              { id: 'a', text: 'charged 20 for order-7', mono: true },
              { id: 'b', text: 'charged 99 for order-7', mono: true },
              { id: 'c', text: 'undefined', mono: true },
              { id: 'd', text: 'It throws a duplicate-key error' },
            ],
            correctOption: 'a',
            explanation: 'The key already has a stored receipt, so the retry replays the first result instead of charging again.',
          },
          {
            id: 'systems-consistency:3',
            type: 'assist',
            question: 'In a saga, what distinguishes orchestration from choreography?',
            options: [
              { id: 'a', text: 'An orchestrator drives each step; choreography has services react to each other\u2019s events' },
              { id: 'b', text: 'Orchestration is synchronous, choreography is always faster' },
              { id: 'c', text: 'Orchestration cannot compensate, choreography can' },
              { id: 'd', text: 'Choreography needs two-phase commit, orchestration does not' },
            ],
            correctOption: 'a',
            explanation: 'Orchestration centralizes the sequence and its compensations, while choreography distributes the decision logic across event handlers.',
          },
          {
            id: 'systems-consistency:4',
            type: 'assist',
            question: 'A service commits to its database and then publishes an event, but it can crash between the two. Which pattern closes that double-write gap?',
            options: [
              { id: 'a', text: 'Transactional outbox: store the event in the same transaction, then relay it' },
              { id: 'b', text: 'Retry the publish until it succeeds' },
              { id: 'c', text: 'Publish first, then write to the database' },
              { id: 'd', text: 'Increase the publish timeout' },
            ],
            correctOption: 'a',
            explanation: 'The event row commits atomically with the state change; a relay publishes it afterwards (at-least-once), and consumers dedupe.',
          },
        ],
      },
      {
        id: 'systems-resilience',
        title: 'Resilience & scaling',
        challenges: [
          {
            id: 'systems-resilience:1',
            type: 'select',
            question: 'What does this log?',
            code: `class CircuitBreaker {
  private failures = 0;
  private state: 'closed' | 'open' | 'half-open' = 'closed';

  call(operation: () => void): string {
    if (this.state === 'open') return 'rejected';
    try {
      operation();
      this.failures = 0;
      this.state = 'closed';
      return 'ok';
    } catch {
      this.failures++;
      if (this.failures >= 2) this.state = 'open';
      return 'failed';
    }
  }
}

const breaker = new CircuitBreaker();
const boom = () => {
  throw new Error('down');
};
console.log(breaker.call(boom));
console.log(breaker.call(boom));
console.log(breaker.call(() => {}));`,
            options: [
              { id: 'a', text: 'failed failed rejected', mono: true },
              { id: 'b', text: 'failed failed ok', mono: true },
              { id: 'c', text: 'failed rejected ok', mono: true },
              { id: 'd', text: 'rejected rejected rejected', mono: true },
            ],
            correctOption: 'a',
            explanation: 'Two failures open the breaker; while open, calls are rejected immediately without running the operation.',
          },
          {
            id: 'systems-resilience:2',
            type: 'select',
            question: 'What does this log?',
            code: `class TokenBucket {
  private tokens: number;
  private readonly capacity: number;
  private readonly refillPerTick: number;

  constructor(capacity: number, refillPerTick: number) {
    this.capacity = capacity;
    this.refillPerTick = refillPerTick;
    this.tokens = capacity;
  }

  tryTake(count: number): boolean {
    if (this.tokens < count) return false;
    this.tokens -= count;
    return true;
  }

  tick(): void {
    this.tokens = Math.min(this.capacity, this.tokens + this.refillPerTick);
  }
}

const bucket = new TokenBucket(3, 1);
console.log(bucket.tryTake(2));
console.log(bucket.tryTake(2));
bucket.tick();
console.log(bucket.tryTake(2));
bucket.tick();
bucket.tick();
console.log(bucket.tryTake(2));`,
            options: [
              { id: 'a', text: 'true false true true', mono: true },
              { id: 'b', text: 'true true false true', mono: true },
              { id: 'c', text: 'true false false true', mono: true },
              { id: 'd', text: 'true false true false', mono: true },
            ],
            correctOption: 'a',
            explanation: 'The bucket starts full at 3; after taking 2 only one token is left, and each tick refills one token up to the capacity.',
          },
          {
            id: 'systems-resilience:3',
            type: 'assist',
            question: 'Why add jitter to exponential backoff?',
            options: [
              { id: 'a', text: 'Without it, clients retry in lockstep and hit the recovering service in synchronized waves' },
              { id: 'b', text: 'It makes each individual retry faster' },
              { id: 'c', text: 'It guarantees the next retry succeeds' },
              { id: 'd', text: 'It removes the need for a maximum delay' },
            ],
            correctOption: 'a',
            explanation: 'Randomized delays spread retries out; synchronized retries are how a small outage turns into a retry storm.',
          },
          {
            id: 'systems-resilience:4',
            type: 'assist',
            question: 'One slow dependency exhausts a shared thread pool and unrelated endpoints start failing. Which pattern contains the damage?',
            options: [
              { id: 'a', text: 'A bulkhead that gives each dependency its own pool or semaphore' },
              { id: 'b', text: 'Retrying every endpoint with backoff' },
              { id: 'c', text: 'One larger global timeout' },
              { id: 'd', text: 'Caching every response' },
            ],
            correctOption: 'a',
            explanation: 'Isolation caps what one dependency can consume, like watertight compartments; retries would only add load to an already struggling system.',
          },
        ],
      },
    ],
  },
  {
    id: 'distributed-algorithms',
    title: 'Distributed Algorithms',
    description: 'Hashing, clocks, CRDTs and coordination algorithms.',
    color: '#8ecae6',
    lessons: [
      {
        id: 'distributed-hashing',
        title: 'Hashing & indexes',
        challenges: [
          {
            id: 'distributed-hashing:1',
            type: 'select',
            question: 'What does this log?',
            code: `const ring = [
  { hash: 10, node: 'A' },
  { hash: 40, node: 'B' },
  { hash: 70, node: 'C' },
];

function owner(keyHash: number): string {
  const found = ring.find((entry) => entry.hash >= keyHash);
  return (found ?? ring[0]).node;
}

console.log(owner(25), owner(70), owner(95));`,
            options: [
              { id: 'a', text: 'B C A', mono: true },
              { id: 'b', text: 'A B C', mono: true },
              { id: 'c', text: 'B C B', mono: true },
              { id: 'd', text: 'C C A', mono: true },
            ],
            correctOption: 'a',
            explanation: 'A key belongs to the first node clockwise from it; 95 wraps past the end of the ring back to A.',
          },
          {
            id: 'distributed-hashing:2',
            type: 'select',
            question: 'What can you conclude from this output?',
            code: `class BloomFilter {
  private readonly bits: boolean[];
  private readonly size: number;

  constructor(size: number) {
    this.size = size;
    this.bits = new Array(size).fill(false);
  }

  private positions(value: string): number[] {
    let h1 = 0;
    let h2 = 0;
    for (const char of value) {
      const code = char.charCodeAt(0);
      h1 = (h1 * 31 + code) % this.size;
      h2 = (h2 * 17 + code + 1) % this.size;
    }
    return [h1, h2];
  }

  add(value: string): void {
    for (const position of this.positions(value)) this.bits[position] = true;
  }

  mightContain(value: string): boolean {
    return this.positions(value).every((position) => this.bits[position]);
  }
}

const filter = new BloomFilter(16);
filter.add('lemon');
console.log(filter.mightContain('lemon'));
console.log(filter.mightContain('melon'));
console.log(filter.mightContain('fig'));`,
            options: [
              { id: 'a', text: 'melon might have been added; fig definitely was not' },
              { id: 'b', text: 'melon was definitely added' },
              { id: 'c', text: 'fig might have been added' },
              { id: 'd', text: 'fig is a false negative' },
            ],
            correctOption: 'a',
            explanation: 'lemon and melon hash to the same bits, so a true answer is only maybe; a false answer is definitive because a bloom filter never has false negatives. LSM-tree indexes keep one per SSTable to skip tables that cannot hold a key.',
          },
          {
            id: 'distributed-hashing:3',
            type: 'assist',
            question: 'Why does a consistent-hashing ring use many virtual nodes per machine?',
            options: [
              { id: 'a', text: 'It smooths the key distribution and limits how much data moves when a node joins or leaves' },
              { id: 'b', text: 'It makes lookups O(1) instead of O(log n)' },
              { id: 'c', text: 'It removes the need for a hash function' },
              { id: 'd', text: 'It guarantees every node stores exactly the same number of keys' },
            ],
            correctOption: 'a',
            explanation: 'More points per node even out the ring\u2019s random gaps, and on membership change only the neighboring arcs move. Rendezvous hashing is an alternative that avoids the ring entirely.',
          },
          {
            id: 'distributed-hashing:4',
            type: 'assist',
            question: 'A Merkle tree has 1024 leaves. How many sibling hashes does a proof that one leaf is in the root need?',
            options: [
              { id: 'a', text: '10', mono: true },
              { id: 'b', text: '1024', mono: true },
              { id: 'c', text: '512', mono: true },
              { id: 'd', text: '1', mono: true },
            ],
            correctOption: 'a',
            explanation: 'The proof is one sibling per level, and 1024 = 2^10 gives 10 levels; the verifier rehashes upward to the root.',
          },
        ],
      },
      {
        id: 'distributed-time',
        title: 'Time & state',
        challenges: [
          {
            id: 'distributed-time:1',
            type: 'select',
            question: 'What does this log?',
            code: `type Message = { clock: number };

class Process {
  clock = 0;

  send(): Message {
    this.clock++;
    return { clock: this.clock };
  }

  receive(message: Message): void {
    this.clock = Math.max(this.clock, message.clock) + 1;
  }
}

const a = new Process();
const b = new Process();
const first = a.send();
const second = a.send();
b.receive(second);
const reply = b.send();
a.receive(reply);
console.log(first.clock, second.clock, reply.clock, a.clock);`,
            options: [
              { id: 'a', text: '1 2 4 5', mono: true },
              { id: 'b', text: '1 2 3 4', mono: true },
              { id: 'c', text: '1 2 4 4', mono: true },
              { id: 'd', text: '1 2 3 5', mono: true },
            ],
            correctOption: 'a',
            explanation: 'Local events increment the clock; a receive advances to max(local, message) + 1, which is why B replies at 4 and A ends at 5.',
          },
          {
            id: 'distributed-time:2',
            type: 'select',
            question: 'What does this log?',
            code: `type Clock = Record<string, number>;

function merge(a: Clock, b: Clock): Clock {
  const result: Clock = { ...a };
  for (const [node, time] of Object.entries(b)) {
    result[node] = Math.max(result[node] ?? 0, time);
  }
  return result;
}

function compare(a: Clock, b: Clock): 'before' | 'after' | 'concurrent' | 'equal' {
  const keys = new Set([...Object.keys(a), ...Object.keys(b)]);
  let aGreater = false;
  let bGreater = false;
  for (const key of keys) {
    const x = a[key] ?? 0;
    const y = b[key] ?? 0;
    if (x > y) aGreater = true;
    if (y > x) bGreater = true;
  }
  if (aGreater && bGreater) return 'concurrent';
  if (aGreater) return 'after';
  if (bGreater) return 'before';
  return 'equal';
}

const base = { a: 1, b: 1 };
const left = merge(base, { a: 2 });
const right = merge(base, { b: 2 });
console.log(compare(left, right));
console.log(compare(left, merge(right, left)));`,
            options: [
              { id: 'a', text: 'concurrent then before' },
              { id: 'b', text: 'concurrent then concurrent' },
              { id: 'c', text: 'before then after' },
              { id: 'd', text: 'equal then concurrent' },
            ],
            correctOption: 'a',
            explanation: 'Neither clock dominates when each replica has advanced its own entry, so they are concurrent; merging both makes left strictly older.',
          },
          {
            id: 'distributed-time:3',
            type: 'assist',
            question: 'A G-Counter is replicated on A and B: A increments its own entry 3 times, B its own entry 4 times, then they merge. What is the value, and why is the merge safe?',
            options: [
              { id: 'a', text: '7: merge takes the per-node maximum, which is commutative and idempotent' },
              { id: 'b', text: '7: merge adds the entries, so redelivery double-counts' },
              { id: 'c', text: '4: the largest single entry wins' },
              { id: 'd', text: '12: merge multiplies the entries' },
            ],
            correctOption: 'a',
            explanation: 'Each replica only touches its own slot, so max per slot equals the sum; merging in any order or repeatedly converges to the same state.',
          },
          {
            id: 'distributed-time:4',
            type: 'assist',
            question: 'Why should timeouts and elapsed-time measurements use a monotonic clock instead of Date.now()?',
            options: [
              { id: 'a', text: 'The wall clock can jump backwards or forwards (NTP, manual changes); monotonic time only moves forward' },
              { id: 'b', text: 'Monotonic time is more precise on every platform' },
              { id: 'c', text: 'Date.now() returns seconds instead of milliseconds' },
              { id: 'd', text: 'The wall clock cannot be compared across processes' },
            ],
            correctOption: 'a',
            explanation: 'A backward wall-clock jump can make a timeout never fire; monotonic elapsed time is immune. LWW registers still use wall clocks, which is why clock skew can pick the wrong winner.',
          },
        ],
      },
      {
        id: 'distributed-consensus',
        title: 'Consensus & coordination',
        challenges: [
          {
            id: 'distributed-consensus:1',
            type: 'select',
            question: 'With 5 replicas, which quorum pair guarantees a read overlaps the latest write?',
            code: `function hasQuorum(n: number, write: number, read: number): boolean {
  return write + read > n;
}

const nodes = 5;
console.log(hasQuorum(nodes, 3, 3));
console.log(hasQuorum(nodes, 2, 2));
console.log(hasQuorum(nodes, 3, 2));`,
            options: [
              { id: 'a', text: 'W=3, R=3', mono: true },
              { id: 'b', text: 'W=2, R=2', mono: true },
              { id: 'c', text: 'W=3, R=2', mono: true },
              { id: 'd', text: 'W=1, R=1', mono: true },
            ],
            correctOption: 'a',
            explanation: 'Overlap requires W + R > N; only 3 + 3 > 5 holds, so the read set must intersect every write set.',
          },
          {
            id: 'distributed-consensus:2',
            type: 'select',
            question: 'What does this log?',
            code: `class Follower {
  private term = 4;
  private votedFor: string | undefined;

  requestVote(candidate: string, candidateTerm: number): string {
    if (candidateTerm < this.term) return 'reject ' + this.term;
    if (candidateTerm > this.term) {
      this.term = candidateTerm;
      this.votedFor = undefined;
    }
    if (this.votedFor !== undefined && this.votedFor !== candidate) {
      return 'reject ' + this.term;
    }
    this.votedFor = candidate;
    return 'grant ' + this.term;
  }
}

const follower = new Follower();
console.log(follower.requestVote('A', 4));
console.log(follower.requestVote('B', 4));
console.log(follower.requestVote('B', 5));
console.log(follower.requestVote('C', 5));`,
            options: [
              { id: 'a', text: 'grant 4, reject 4, grant 5, reject 5', mono: true },
              { id: 'b', text: 'grant 4, grant 4, grant 5, grant 5', mono: true },
              { id: 'c', text: 'grant 4, reject 4, reject 5, grant 5', mono: true },
              { id: 'd', text: 'reject 4, reject 4, grant 5, grant 5', mono: true },
            ],
            correctOption: 'a',
            explanation: 'A follower grants at most one vote per term; a higher term resets the vote, so B wins term 5 and C is rejected.',
          },
          {
            id: 'distributed-consensus:3',
            type: 'assist',
            question: 'A node forwards each update to 3 random peers per round. Why does the update still reach nearly every node quickly?',
            options: [
              { id: 'a', text: 'The informed set grows exponentially until most nodes are covered, so O(log n) rounds suffice' },
              { id: 'b', text: 'Random fan-out guarantees every node within exactly 3 rounds' },
              { id: 'c', text: 'Gossip needs a leader to forward each message' },
              { id: 'd', text: 'Each message is retried until every node acknowledges it' },
            ],
            correctOption: 'a',
            explanation: 'With fan-out b the informed count grows like b^r until saturation; duplicates and the tail slow the last few nodes, not the bulk.',
          },
          {
            id: 'distributed-consensus:4',
            type: 'assist',
            question: 'In two-phase commit, the coordinator crashes after some participants voted yes. What can those participants safely do?',
            options: [
              { id: 'a', text: 'Nothing on their own: they hold locks and wait for the coordinator or a termination protocol' },
              { id: 'b', text: 'Commit, because they voted yes' },
              { id: 'c', text: 'Abort, because the coordinator is gone' },
              { id: 'd', text: 'Elect a new coordinator without any durable log' },
            ],
            correctOption: 'a',
            explanation: 'One participant may already have committed while another has not, so a unilateral decision risks inconsistency; recovery needs the coordinator\u2019s decision log. This blocking window is why sagas are preferred for long-running work.',
          },
        ],
      },
    ],
  },
];
