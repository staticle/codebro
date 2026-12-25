# DSA visualisation parity ledger

Tracks operation-level coverage of the UBC/USF **Data Structures Visualization**
bundle (visualization-1.0) against our `src/dsa/` specs, plus tutorial and quiz
consistency.

- **Reference:** `/tmp/ubc-1.0-extract/visualization/AlgorithmLibrary/*.js`.
  An algorithm's operation surface is what `addControls` registers via
  `addControlToAlgorithmBar("Button", …)`, plus menu items and `implementAction*`.
- **Ours:** `src/dsa/structures/*.ts`, exported through `src/dsa/catalog.ts`.
  Each spec exposes `operations: [{ id, label, code, demo }]`, a `quiz`, and an
  `initial` scene. Its tutorial is `src/data/dsa/tutorials/<id>.md`.

## Verdict key

| Mark | Meaning |
| --- | --- |
| ✅ | every UBC operation has an equivalent |
| 🟡 | covered, but the input model differs (ours replays a fixed demo; UBC takes free text) |
| ❌ | at least one UBC operation is missing |
| ➕ | we offer operations UBC does not |

Our player is **demo-driven**: operations replay pre-computed step snapshots
rather than accepting arbitrary user input. A UBC "Insert ⟨field⟩" against our
"Insert 50, 30, 70" is therefore 🟡 — same operation, different input model —
not ❌. This input-model divergence is systematic and is **not** counted as a
gap anywhere below; it is called out once, here.

## Caveats on the reference itself

Three findings mean UBC is **not** an unqualified source of truth:

1. **`DPMatrixMultiply.js` is a broken artifact, not matrix-chain multiplication.**
   Byte-diffing it against `DPLCS.js` (class name normalized) shows only two real
   changes: the code-panel array is swapped for matrix-chain text that no method
   ever references, and `buildLCSFromTable` plus its call sites are deleted. Every
   control, label, callback and highlight index is still LCS. **Do not port it as
   a spec** — if we want the algorithm it must be written from the recurrence.
2. **`Search.html` and `DPMatrixMultiply.html` are unreachable** from
   `Algorithms.html`; they are orphan pages. We still ship a `search` spec, so we
   are ahead of the shipped bundle here.
3. **UBC has its own bugs:** `DPChange`'s greedy loop uses `while (n <= coin)`
   (inverted comparison) and `DPFib` uses the nonstandard `fib(0) = fib(1) = 1`.

## Ledger

UBC ships 59 files in `AlgorithmLibrary`. Excluding 8 base/infrastructure files
(`Algorithm`, `Graph`, `Hash`, `MyAlgorithm`, `TestAlgorithmOld`, `Recursive`,
`EventTest`, `ClosedHashBucket`) and 5 2-D/3-D canvas demos that are not data
structures (`ChangingCoordinate2D/3D`, `RotateScale2D/3D`, `RotateTranslate2D`)
leaves **46 algorithms**.

| # | UBC algorithm | UBC operations | Our spec | Ops | Tutorial | Quiz | Gaps / notes |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | AVL.js | Insert, Delete, Find, Print | `avl` | ✅ | ✅ | ✅ | Insert fused into the rotate demo — no balanced-insert-without-rotation case (input model). Print is an in-order walk. |
| 2 | BFS.js | Run BFS (+ graph controls) | `bfs` | 🟡 | 🟡 | ✅ | Graph-construction controls absent. `from-index` undocumented in tutorial. ➕ BFS tree-edges. |
| 3 | BinomialQueue.js | Insert, Remove Smallest, Clear Heap | `binomial-queue` | 🟡 | ✅ | ✅ | ➕ explicit Merge (UBC merges internally only). |
| 4 | BoyerMoore.js | Reset, Search (+ text/pattern fields) | `boyer-moore` | 🟡 | ❌ | ✅ | Tutorial lists operations that do not exist (`align`, `compare`) and omits `search`/`reset`. UBC also visualises the last-occurrence shift table. |
| 5 | BPlusTree.js | Insert, Delete, Find, Print, Clear, Max Degree 3–7 | `bplus` | ✅ | ✅ | ✅ | Full control parity: print, clear and the Max Degree 3–7 radio. |
| 6 | BST.js | Insert, Delete, Find, Print | `bst` | ✅ | ✅ | ✅ | Three-case delete and the in-order print both match. |
| 7 | BTree.js | Insert, Delete, Find, Print, Clear, Max Degree 3–7, Preemptive Split | `btree` | ✅ | ✅ | ✅ | Full control parity: print, clear, Max Degree 3–7 and the Preemptive Split checkbox. |
| 8 | BucketSort.js | Randomize List, Bucket Sort | `bucket-sort` | 🟡 | ✅ | ✅ | **Range clamp:** fixed 5 buckets / scale 10 collapses custom values ≥ 50 into the last bucket and silently mis-sorts. UBC scales buckets to the data range. |
| 9 | ClosedHash.js | Insert, Delete, Find, Hash Int/Strings, Linear/Quadratic/Double | `closed-hash` | 🟡 | ❌ | ✅ | **search/delete hardcode linear probing**, so quadratic/double-hashed tables cannot be searched correctly. No Hash Int/Strings toggle. Tutorial's worked example uses `% 7` against a 10-slot table. |
| 10 | ComparisonSort.js | Randomize, Insertion, Selection, Bubble, Quick, Merge, Shell, Change Size | `comparison-sort` | 🟡 | ❌ | ✅ | Change Size superseded by free custom values. **Tutorial documents 1 of 6 sorts** and 1 of 3 complexity rows. |
| 11 | CompressedTrie.js | Lookup, Insert, Remove | `compressed-trie` | 🟡 | ❌ | ✅ | Tutorial omits removal label re-merge — the operation that makes radix trees distinctive. |
| 12 | ConnectedComponent.js | Run Connected Component | `connected-components` | 🟡 | ✅ | ✅ | UBC records per-vertex discovery/finish timestamps; ours shows none. |
| 13 | CountingSort.js | Randomize List, Counting Sort | `counting-sort` | 🟡 | ✅ | ✅ | |
| 14 | DFS.js | Run DFS (+ graph controls) | `dfs` | 🟡 | 🟡 | ✅ | Tutorial's recursion trace narrates per-node pops the demo never shows. `from-index` undocumented. ➕ fixed second start. |
| 15 | DijkstraPrim.js | Run Dijkstra, Run Prim (+ graph controls) | `dijkstra`, `prim` | 🟡 | 🟡 | ✅ | UBC combines both on one page. `from-index` undocumented in both tutorials. ➕ path back-tracing. |
| 16 | DisjointSet.js | Find, Union, Path Compression, Union By Rank, rank-type radio | `disjoint-sets` | ✅ | ✅ | ✅ | Union by height/size and the compression toggle are both live; ranks are derived from the parent[] panel so they survive across operations. Scale 6 vs UBC's 16 (input model). |
| 17 | DPChange.js | Change Recursive, Table, Memoized, Greedy + coin-set radios | `dp-change` | 🟡 | ✅ | ✅ | Memoized added, and the answer walk recovers *which* coins the optimum used. The coin-set radios are an input-model divergence. |
| 18 | DPFib.js | Fibonacci Recursive, Table, Memoized | `dp-fib` | 🟡 | ❌ | ✅ | Tutorial omits recursive/memo. ➕ cache-hit `lookup`. |
| 19 | DPLCS.js | LCS Recursive, Table, Memoized (+ S1/S2 fields) | `dp-lcs` | 🟡 | ✅ | ✅ | Reconstruct back-traces the table and lays out the subsequence. S1/S2 fields are an input-model divergence. |
| 20 | DPMatrixMultiply.js | *(LCS controls — copy-paste artifact)* | — | n/a | n/a | n/a | **Not a gap.** Broken DPLCS fork; the matrix text is dead code. See reference caveats. |
| 21 | FibonacciHeap.js | Insert, Remove Smallest, Clear Heap | `fibonacci-heap` | 🟡 | 🟡 | ✅ | ➕ Merge forests. Demo caption "consolidation is deferred" contradicts its own `code: consolidate()` and the tutorial. |
| 22 | Floyd.js | Run Floyd-Warshall | `floyd` | 🟡 | ✅ | ✅ | ➕ staged k-rounds. |
| 23 | Heap.js | Insert, Remove Smallest, Clear Heap, BuildHeap | `binary-heap` | 🟡 | ❌ | ✅ | **Tutorial is inverted** — describes a max-heap ("extract-max", "peek … is the maximum") against a min-heap spec. ➕ Peek min. |
| 24 | HeapSort.js | Randomize Array, Heap Sort | `heap-sort` | 🟡 | ✅ | ✅ | ➕ extracted-output row. |
| 25 | Huffman.js | Reset, Build tree (+ text field) | `huffman` | 🟡 | 🟡 | ✅ | No Reset button (covered by replay semantics). No user-defined frequencies. ➕ code-table display, which UBC never shows. |
| 26 | KnuthMorrisPratt.js | Reset, Build failure function, Search | `knuth-morris-pratt` | 🟡 | ✅ | ✅ | "Build failure function" ≡ our "Build π". Tutorial clean. |
| 27 | Kruskal.js | Run Kruskal | `kruskal` | 🟡 | ✅ | ✅ | UBC shows a disjoint-set membership panel during the scan; ours does not. |
| 28 | LeftistHeap.js | Insert, Remove Smallest, Clear Heap | `leftist-heap` | 🟡 | ❌ | ✅ | **Tutorial factual error:** delete-min described as "a merge with a singleton"; it merges the root's two children. ➕ explicit Merge. |
| 29 | OpenHash.js | Insert, Delete, Find, Hash Int/Strings | `open-hash` | 🟡 | ❌ | ✅ | No Hash Int/Strings toggle (we are integer-only). Tutorial omits delete. |
| 30 | QueueArray.js | Enqueue, Dequeue, Clear Queue | `queue-array` | 🟡 | ❌ | ✅ | UBC is a genuine circular buffer with head/tail and a full-check; ours is a dynamic list. Tutorial omits clear. ➕ Peek. |
| 31 | QueueLL.js | Enqueue, Dequeue, Clear Queue | `queue-linked` | ✅ | ✅ | ✅ | Full parity; ➕ Peek. |
| 32 | RadixSort.js | Randomize List, Radix Sort | `radix-sort` | 🟡 | ✅ | ✅ | **Fixed:** demo ran only 2 passes against an input containing 802, so the "Sorted" caption was false. Now loops to the max digit width. |
| 33 | RecFact.js | Factorial (+ user n) | `rec-fact` | 🟡 | 🟡 | ✅ | Frozen trace, no input surface. UBC draws activation records with fields that mutate per step; ours swaps labels wholesale. |
| 34 | RecQueens.js | Queens (+ board size 1–8) | `rec-queens` | 🟡 | 🟡 | ✅ | Fixed 4×4. `noConflicts` is not a visible frame; dual internal/logical board representation missing. |
| 35 | RecReverse.js | Reverse (+ user word) | `rec-reverse` | 🟡 | 🟡 | ✅ | Frozen trace `"abcd"`; no activation-record fields. |
| 36 | RedBlack.js | Insert, Delete, Find, Print, Show Null Leaves | `redblack` | ✅ | ✅ | ✅ | Print plus the Show Null Leaves radio, which draws the CLRS phantom ∅ leaves the black-height rule counts. |
| 37 | Search.js | Linear, Binary Search (+ size radio) | `search` | 🟡 | ✅ | ✅ | UBC page is an orphan (unreachable). Fixed happy path: no target input, no size selector, no not-found branch, no low/mid/high markers. |
| 38 | SimpleStack.js | Push, Pop | `simple-stack` | 🟡 | ✅ | ✅ | Op set matches exactly. |
| 39 | SkewHeap.js | Insert, Remove Smallest, Clear Heap | `skew-heap` | 🟡 | ✅ | ✅ | ➕ explicit Merge. |
| 40 | SkipList.js | Lookup, Insert, Remove (+ coin-flip field) | `skip-list` | 🟡 | ❌ | ✅ | UBC takes a user-typed coin-flip bit string; ours fixes levels internally. Tutorial omits the multi-level unlink. |
| 41 | SplayTree.js | Insert, Delete, Find, Print | `splay` | ✅ | ✅ | ✅ | Search descends and splays the hit. UBC splays on insert, ours does not (➕ explicit Splay). |
| 42 | StackArray.js | Push, Pop, Clear Stack | `stack-array` | 🟡 | ❌ | ✅ | UBC is a fixed 30-slot indexed array with a top counter; ours is dynamic. Tutorial omits clear. ➕ Peek. |
| 43 | StackLL.js | Push, Pop, Clear Stack | `stack-linked` | ✅ | ✅ | ✅ | Full parity; ➕ Peek. |
| 44 | TopoSortDFS.js | Do Topological Sort | `topo-dfs` | 🟡 | ✅ | ✅ | ➕ staged split. |
| 45 | TopoSortIndegree.js | Do Topological Sort (Kahn) | `topo-indegree` | 🟡 | ✅ | ✅ | ➕ staged split. |
| 46 | Trie.js | Lookup, Insert, Remove | `trie` | 🟡 | ❌ | ✅ | Tutorial omits dead-node pruning on removal. |

**Score:** across the 45 real algorithms (row 20 excluded as a broken artifact):
**9 ✅ / 36 🟡 / 0 ❌**. No algorithm is missing outright — every UBC page has a
counterpart spec — and **no UBC operation is absent**. What remains is the 🟡
band: input-model divergences (our player replays a pre-computed demo where UBC
takes free text) and the two deliberately-excluded toggles below.

## Tutorials and quizzes

Every spec ships a tutorial (`src/data/dsa/tutorials/<id>.md`, 47/47) and an
inline MCQ quiz (`quiz:` on the spec, 47/47). Structural coverage is complete.

**Quizzes are clean.** Every marked answer across all 47 quizzes was verified
correct and consistent with its own explanation; every tutorial complexity claim
matches the spec's `complexity` field and standard results. No quiz edits needed.

**Tutorials are the weak axis** — 20 of 47 need work, concentrated in two
patterns:

1. **Operations added after the tutorial was written** (13 specs): `avl`, `bst`,
   `splay`, `trie`, `compressed-trie`, `skip-list`, `redblack`, `btree`, `bplus`,
   `open-hash`, `stack-array`, `queue-array`, and the `dp-*` trio. Each gained a
   delete/remove/recursive/memo/greedy operation the tutorial predates. The
   substantive teaching losses are BST's three splice cases and AVL's
   delete-time rebalancing (a distinct algorithm from insert rebalancing).
2. **Factual errors** (3 specs): `binary-heap` is inverted (max-heap prose on a
   min-heap spec); `leftist-heap` misdescribes delete-min; `closed-hash`'s worked
   example uses `% 7` against a 10-slot table, teaching a probe that never occurs.

Plus documentation drift: `comparison-sort` documents 1 of 6 sorts, `boyer-moore`
lists operations that do not exist, and the `rec-*` trio lists narrative phases
rather than the spec's actual operation ids.

**Policy:** any change to an operation, an algorithm's behaviour, or a defect fix
must update the matching tutorial and quiz in the same commit. A ✅ on operations
does not imply a ✅ on tutorial or quiz.

## Fixed defects

| Area | Defect | Fix |
| --- | --- | --- |
| `binary-heap` | min-heap polarity inverted | `f66843ed7` |
| `redblack` | delete fix-up did not follow CLRS | `7a529255a` |
| `knuth-morris-pratt` | no "Build failure function" operation | `5819c5ef4` |
| player | no reset-to-beginning control | `5819c5ef4` |
| `btree`, `bplus` | delete lost keys, left empty slots, routed by stale separators | `6c3b6b138` |
| `radix-sort` | 2 hardcoded passes vs an input containing 802 — "Sorted" caption was false | `f63766dec` |
| `dp-lcs`, `dp-change` | no LCS back-trace; the change answer gave a count, not the coins | `f63766dec` |
| every binary tree | `flattenTree` never set `parent`, so `btreeScene` skipped every edge — bst/avl/redblack/splay rendered unconnected circles | this commit |
| `disjoint-sets` | `dsParentsFrom` matched the object id against the label, so "Find value"/"Union values" silently reset to singletons and never read the live board | this commit |

## Standing directive

**Keep working the findings in a loop — add missing features, re-run this audit
after each implementation pass — until every algorithm is at 1:1 parity and no
audit finding remains open.** Each pass: implement, then re-audit to confirm the
verdicts actually moved. Do not stop at "the obvious ones are done".

## Open work

### Correctness (defects, not parity)

- [ ] **B-slot insert is fragile under repeated splits.** A fuzz sweep (300
      trials, LCG-seeded, degrees 3–7, insert/delete interleaved) fails on the
      committed tree: after a root split the promoted key becomes a separator,
      the next promotion pushes onto a parent whose separators are stale, and a
      slot ends up holding a duplicate key or losing one. The shipped demos
      insert five fixed values — one root split — so the suite never reaches it.
      Reproduce by typing six or more values into the B-tree workspace.
- [x] `closed-hash` — search/delete hardcoded linear probing, so a quadratic or
      double-hashed table reported a present key as absent. `probeTo` now walks
      each probe sequence until one resolves.
- [x] `radix-sort` — two hardcoded passes against an input containing 802.
- [x] ~~`bucket-sort`~~ — **not a defect.** The agent report claimed values ≥ 50
      mis-sort, but line 366 sorts the whole concatenated array, and the clamp
      `min(buckets-1, floor(v/scale))` is monotonic in `v`, so bucket ranges stay
      ordered and the output is always sorted. The real issue is cosmetic: the
      caption "each holding a tenth of the range" is inaccurate once values reach
      50, and the distribution is lumpy.

### Missing operations (❌ rows)

- [x] **Print / traversal dump** — `avl`, `bst`, `redblack`, `splay` walk in
      order; `btree`, `bplus` dump the leaves, where every key lives.
- [x] **`splay` Find/Search** — descends, then splays the hit to the root.
- [x] **`stack-linked`, `queue-linked` Clear**.
- [x] **Max Degree control** — `btree`, `bplus` (UBC radios 3–7).
- [x] **`dp-change` Memoized** operation.
- [x] **LCS reconstruction** back-trace — `dp-lcs`.
- [x] **B-tree Preemptive Split** — splits a full node before descending rather
      than after inserting. The tree comes out taller, which the caption now says.

### Tutorials

- [x] Factual errors: `binary-heap` (inverted), `leftist-heap` (delete-min),
      `closed-hash` (`% 7` → `% 10` worked example).
- [x] Operation drift across the 13 specs, plus `comparison-sort`, `boyer-moore`
      and the `rec-*` trio. Verified mechanically: every spec operation id and
      complexity row now appears in its tutorial.

### Display toggles

- [x] RedBlack "Show Null Leaves" — draws the CLRS phantom ∅ leaves.
- [x] DisjointSet Union By Rank / rank-type / compression-off.
- [x] B-tree Preemptive Split — with the Max Degree radio.
- [ ] Hash Integer/Strings — **not doing.** Our value pipeline is numeric
      end to end (`valuesOr`, `valuesFrom`, the driver's coercion); string keys
      are an input-model divergence, which this ledger does not count as a gap.

### Deliberately not doing

- **DP Matrix Multiply** — the UBC file is a broken DPLCS fork. If we want the
  algorithm, write it from the recurrence; do not port the file.
- **Hash Integer/Strings** — see above.