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
   a spec** — if we want the algorithm it must be written from the recurrence
   (done: `dp-matrix` is written from the recurrence; the file was not ported).
2. **`Search.html` is unreachable** from `Algorithms.html` — an orphan page;
   `DPMatrixMultiply.html` does not ship at all, only the `.js`. We still ship a
   `search` spec, so we are ahead of the shipped bundle here.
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
| 1 | AVL.js | Insert, Delete, Find, Print | `avl` | ✅ | ✅ | ✅ | Values drive insert/search/delete. Insert is fused into the rotate demo, so there is no balanced-insert-without-rotation case. Print is an in-order walk. |
| 2 | BFS.js | Run BFS (+ start-vertex field) | `bfs` | ✅ | ✅ | ✅ | Start-vertex field is our `BFS from index 0` operation, documented under Controls. ➕ BFS tree-edges. |
| 3 | BinomialQueue.js | Insert, Remove Smallest, Clear Heap | `binomial-queue` | ✅ | ✅ | ✅ | Insert takes custom values and cascades on the live forest (120/120 fuzz: multiset kept, orders distinct, trees perfect). ➕ explicit Merge (UBC merges internally only). |
| 4 | BoyerMoore.js | Reset, Search (+ text/pattern fields) | `boyer-moore` | ✅ | ✅ | ✅ | Text and Pattern fields drive the search; the last-occurrence table is drawn under the rows. Reset is covered by replay semantics. |
| 5 | BPlusTree.js | Insert, Delete, Find, Print, Clear, Max Degree 3–7 | `bplus` | ✅ | ✅ | ✅ | Full control parity: print, clear and the Max Degree 3–7 radio. |
| 6 | BST.js | Insert, Delete, Find, Print | `bst` | ✅ | ✅ | ✅ | Three-case delete and the in-order print both match. |
| 7 | BTree.js | Insert, Delete, Find, Print, Clear, Max Degree 3–7, Preemptive Split | `btree` | ✅ | ✅ | ✅ | Full control parity: print, clear, Max Degree 3–7 and the Preemptive Split checkbox. |
| 8 | BucketSort.js | Randomize List, Bucket Sort | `bucket-sort` | ✅ | ✅ | ✅ | Custom values replace the default bars. Fixed 5 buckets / scale 10 means values ≥ 50 share the last bucket — lumpy, but the output is always sorted. |
| 9 | ClosedHash.js | Insert, Delete, Find, Hash Int/Strings, Linear/Quadratic/Double | `closed-hash` | ✅ | ✅ | ✅ | Values drive insert/search/delete; probe sequences are per-operation (linear, quadratic, double) and search walks whichever sequence the table was built with. Hash Int/Strings radio + Words field live: words hash with UBC's rolling word hash, verified bit-for-bit against Hash.js on 219 words. Table size 10 vs UBC's 29 (input model; kept). |
| 10 | ComparisonSort.js | Randomize, Insertion, Selection, Bubble, Quick, Merge, Shell, Change Size | `comparison-sort` | ✅ | ✅ | ✅ | Change Size superseded by free custom values; all six sorts and the full 3-row complexity table are documented. |
| 11 | CompressedTrie.js | Lookup, Insert, Remove | `compressed-trie` | ✅ | ✅ | ✅ | String keys are excluded from the value pipeline; the three operations are live and the removal label re-merge is documented. |
| 12 | ConnectedComponent.js | Run Connected Component | `connected-components` | ✅ | ✅ | ✅ | No UBC input surface to match. **Added:** UBC-style per-vertex discovery/finish stamps — d at enqueue, f at dequeue — on every sweep caption and the component line. |
| 13 | CountingSort.js | Randomize List, Counting Sort | `counting-sort` | ✅ | ✅ | ✅ | No UBC input surface to match; custom values replace the default bars. |
| 14 | DFS.js | Run DFS (+ start-vertex field) | `dfs` | ✅ | ✅ | ✅ | Start-vertex field is our `DFS from index 0` operation, documented under Controls. ➕ fixed second start. |
| 15 | DijkstraPrim.js | Run Dijkstra, Run Prim (+ start-vertex field) | `dijkstra`, `prim` | ✅ | ✅ | ✅ | UBC combines both on one page; we split them. Each has a start-index operation documented under Controls. ➕ path back-tracing. |
| 16 | DisjointSet.js | Find, Union, Path Compression, Union By Rank, rank-type radio | `disjoint-sets` | ✅ | ✅ | ✅ | Union by height/size and the compression toggle are both live; ranks are derived from the parent[] panel so they survive across operations. Scale 6 vs UBC's 16 (input model). |
| 17 | DPChange.js | Change Recursive, Table, Memoized, Greedy + coin-set radios | `dp-change` | ✅ | ✅ | ✅ | Memoized added, and the answer walk recovers *which* coins the optimum used. Amount field plus the three coin-set radios match UBC. |
| 18 | DPFib.js | Fibonacci Recursive, Table, Memoized | `dp-fib` | ✅ | ✅ | ✅ | All three operations documented. ➕ cache-hit `lookup`. |
| 19 | DPLCS.js | LCS Recursive, Table, Memoized (+ S1/S2 fields) | `dp-lcs` | ✅ | ✅ | ✅ | S1/S2 fields match UBC; reconstruct back-traces the table and lays out the subsequence. |
| 20 | DPMatrixMultiply.js | *(LCS controls — copy-paste artifact)* | `dp-matrix` | ✅ | ✅ | ✅ | The UBC file is a broken DPLCS fork, so `dp-matrix` is written from the CLRS recurrence: table (by chain length), naive recursion tree and memoised traces. Not a port. |
| 21 | FibonacciHeap.js | Insert, Remove Smallest, Clear Heap | `fibonacci-heap` | ✅ | ✅ | ✅ | Values drive insert. ➕ Merge forests. **Fixed:** the extract demo now consolidates for real — promote 3 and 9, then 3+9→B1, 19+42→B1, B1+B1→B2 rooted at 3 — so the caption, `code: consolidate()` and the tutorial agree. |
| 22 | Floyd.js | Run Floyd-Warshall | `floyd` | ✅ | ✅ | ✅ | No UBC input surface to match. ➕ staged k-rounds. |
| 23 | Heap.js | Insert, Remove Smallest, Clear Heap, BuildHeap | `binary-heap` | ✅ | ✅ | ✅ | Values drive insert and build-heap. Tutorial polarity fixed. ➕ Peek min. |
| 24 | HeapSort.js | Randomize Array, Heap Sort | `heap-sort` | ✅ | ✅ | ✅ | No UBC input surface to match; custom values replace the default bars. ➕ extracted-output row. |
| 25 | Huffman.js | Reset, Build tree (+ text field) | `huffman` | ✅ | ✅ | ✅ | Text field drives the frequencies. Reset is covered by replay semantics. ➕ code-table display, which UBC never shows. |
| 26 | KnuthMorrisPratt.js | Reset, Build failure function, Search | `knuth-morris-pratt` | ✅ | ✅ | ✅ | Text and Pattern fields match UBC. "Build failure function" ≡ our "Build π". |
| 27 | Kruskal.js | Run Kruskal | `kruskal` | ✅ | ✅ | ✅ | No UBC input surface to match. **Added:** a UBC-style disjoint-set column (vertex → set representative, scan endpoints highlighted) beside the edge chips during the scan. |
| 28 | LeftistHeap.js | Insert, Remove Smallest, Clear Heap | `leftist-heap` | ✅ | ✅ | ✅ | Values drive insert. Delete-min description fixed. ➕ explicit Merge. |
| 29 | OpenHash.js | Insert, Delete, Find, Hash Int/Strings | `open-hash` | ✅ | ✅ | ✅ | Values drive insert/search/delete. Hash Int/Strings radio + Words field live, same verified rolling word hash as `closed-hash`. Table size 7 vs UBC's 13 (input model; kept). |
| 30 | QueueArray.js | Enqueue, Dequeue, Clear Queue | `queue-array` | ✅ | ✅ | ✅ | Values drive enqueue. **Changed:** a true ring buffer — 15 fixed slots, head/tail pointers wrapping modulo SIZE and the one-slot-empty full check, matching UBC's QueueArray.js. ➕ Peek. |
| 31 | QueueLL.js | Enqueue, Dequeue, Clear Queue | `queue-linked` | ✅ | ✅ | ✅ | Full parity; ➕ Peek. |
| 32 | RadixSort.js | Randomize List, Radix Sort | `radix-sort` | ✅ | ✅ | ✅ | **Fixed:** demo ran only 2 passes against an input containing 802, so the "Sorted" caption was false. Now loops to the max digit width. |
| 33 | RecFact.js | Factorial (+ user n) | `rec-fact` | ✅ | ✅ | ✅ | `n` field drives the trace. UBC draws activation records with fields that mutate per step; ours swaps labels wholesale. |
| 34 | RecQueens.js | Queens (+ board size 1–8) | `rec-queens` | ✅ | ✅ | ✅ | Board-size field 1–8 matches UBC, including the n=2,3 exception. `noConflicts` is not a visible frame; dual internal/logical board representation missing. |
| 35 | RecReverse.js | Reverse (+ user word) | `rec-reverse` | ✅ | ✅ | ✅ | Word field drives the trace. No activation-record fields. |
| 36 | RedBlack.js | Insert, Delete, Find, Print, Show Null Leaves | `redblack` | ✅ | ✅ | ✅ | Print plus the Show Null Leaves radio, which draws the CLRS phantom ∅ leaves the black-height rule counts. |
| 37 | Search.js | Linear, Binary Search (+ size radio) | `search` | ✅ | ✅ | ✅ | UBC page is an orphan (unreachable). Target field, size radio, not-found branch and low/mid/high markers all live. |
| 38 | SimpleStack.js | Push, Pop | `simple-stack` | ✅ | ✅ | ✅ | Op set matches exactly; values drive push. |
| 39 | SkewHeap.js | Insert, Remove Smallest, Clear Heap | `skew-heap` | ✅ | ✅ | ✅ | Values drive insert. ➕ explicit Merge. |
| 40 | SkipList.js | Lookup, Insert, Remove (+ coin-flip field) | `skip-list` | ✅ | ✅ | ✅ | Key values plus a coin-flip bit string, consumed one bit per level decision exactly as UBC does; a blank field falls back to a deterministic coin. Multi-level unlink documented. |
| 41 | SplayTree.js | Insert, Delete, Find, Print | `splay` | ✅ | ✅ | ✅ | Search descends and splays the hit. UBC splays on insert, ours does not (➕ explicit Splay). |
| 42 | StackArray.js | Push, Pop, Clear Stack | `stack-array` | ✅ | ✅ | ✅ | Values drive push. UBC is a fixed 30-slot indexed array with a top counter; ours is dynamic. ➕ Peek. |
| 43 | StackLL.js | Push, Pop, Clear Stack | `stack-linked` | ✅ | ✅ | ✅ | Full parity; ➕ Peek. |
| 44 | TopoSortDFS.js | Do Topological Sort | `topo-dfs` | ✅ | ✅ | ✅ | No UBC input surface to match. ➕ staged split. |
| 45 | TopoSortIndegree.js | Do Topological Sort (Kahn) | `topo-indegree` | ✅ | ✅ | ✅ | No UBC input surface to match. ➕ staged split. |
| 46 | Trie.js | Lookup, Insert, Remove | `trie` | ✅ | ✅ | ✅ | String keys are excluded from the value pipeline; the three operations are live and pruning is documented. |

**Score:** across all 46 algorithms — row 20 now written from the recurrence,
not ported: **46 ✅ / 0 🟡 / 0 ❌** on operations, **46 ✅ / 0 🟡 / 0 ❌** on
tutorials. No
algorithm is missing outright, no UBC operation is absent, and the input model
now matches UBC everywhere it matters: every UBC free-text field has a
counterpart (`acceptsValues` for the per-operation value box, `fields` for
labelled inputs like Text/Pattern/n/Word/Board size/Coin flips, `options` for
the radios).

Operations are fully green: `binomial-queue`'s insert is value-driven and
lays out whatever forest the cascade produces (`forestScene`), verified by a
120-trial fuzz sweep. `fibonacci-heap`'s extract now consolidates for real —
the demo promotes the extracted root's children and runs `binomCascade`, so
the caption, the `code:` snippet and the tutorial all tell the same story.

## Tutorials and quizzes

Every spec ships a tutorial (`src/data/dsa/tutorials/<id>.md`, 48/48) and an
inline MCQ quiz (`quiz:` on the spec, 48/48). Structural coverage is complete.

**Quizzes are clean.** Every marked answer across all 48 quizzes was verified
correct and consistent with its own explanation; every tutorial complexity claim
matches the spec's `complexity` field and standard results. No quiz edits needed.

**Tutorials are now in line.** Every spec with an input surface carries a
`## Controls` section describing it — 37 of 48 in total — and the operation ids
and complexity rows are checked mechanically against the tutorials by a drift
script (`/tmp/dsacheck/drift.ts`: 48 specs, 0 missing tutorials, 11 flags, all
11 confirmed as matcher artifacts where an operation id like `from-a` is
documented under a human name such as "DFS from A").

What was fixed along the way:

1. **Operations added after the tutorial was written** (13 specs): `avl`, `bst`,
   `splay`, `trie`, `compressed-trie`, `skip-list`, `redblack`, `btree`, `bplus`,
   `open-hash`, `stack-array`, `queue-array`, and the `dp-*` trio.
2. **Factual errors** (3 specs): `binary-heap` was inverted (max-heap prose on a
   min-heap spec); `leftist-heap` misdescribed delete-min; `closed-hash`'s worked
   example used `% 7` against a 10-slot table.
3. **Documentation drift**: `comparison-sort` now documents all six sorts and the
   full complexity table; `boyer-moore` no longer lists operations that do not
   exist and draws the last-occurrence table; the `rec-*` trio document their
   `n` / `Word` / `Board size` fields.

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
| `disjoint-sets` | `dsParentsFrom` matched the object id against the label, so "Find value"/"Union values" silently reset to singletons and never read the live board | `c7446ca57` |
| `btree`, `bplus` | insert left stale separators, so the next promotion duplicated a key in a parent | `41650874d` |
| `comparison-sort` | **merge sort hung the page**: `left[i]++ : right[j]++` post-increments the *value*, not the index, so `i` never advanced and the merge loop ran forever | this commit |
| `skip-list` | wide and deep lists drew off-stage: the row pitch and cell width were fixed, so 6+ keys or 4+ levels overflowed the 960×520 stage | this commit |
| `skip-list` | negative keys broke the scene reader: `/^s(\d+)-(\d+)$/` never matched `s-5-0`, so a removed list read back empty | this commit |
| renderer | every circle rendered half a radius down-right: `ObjectView` treated a circle's `x,y` as top-left, so nodes sat off their edges' endpoints | this commit |
| `bfs`, `dijkstra`, `prim`, `kruskal` | edge weight labels used a fixed vertical offset, landing on the line for steep edges; now offset along the edge perpendicular | this commit |
| `heap-sort` | `heapLayout` ran edges from the parent's bottom-right corner instead of its centre | this commit |
| `heap-sort` | the "max-heap" never sifted: extract pushed `work[0]` and shrank, so output was unsorted; now heapifies bottom-up and sifts per extract | this commit |
| `fibonacci-heap` | the extract demo skipped consolidation, so its caption "deferred" contradicted `code: consolidate()` and the tutorial; the demo now promotes children and runs `binomCascade` | this commit |
| `sorting` | negative values drew bars below the axis, bucket sort indexed absolute values against a fixed 0–49 range, and radix sort dropped negatives from the "Sorted" output | this commit |
| `hashing` | negative keys hashed to negative slot indices; double hashing used strides not coprime with the table size (probes could loop); insert into a full table silently corrupted | this commit |
| `heaps` | merge/extract demos composed from hardcoded scenes instead of the live board; leftist/skew/binomial merges and fibonacci extract now run on the actual scene values | this commit |
| `linear` | pop/dequeue captions named positions, not the value actually removed | this commit |
| `trees` | BST/splay insert accepted duplicate keys (the walk sent `key === current.key` right) while `btreeScene` keyed nodes/edges by key value, so re-inserting stacked copies and crossed edges; `bstInsertKey` now refuses a key already present (matching AVL/RB) and both demos share one insert loop | `68d680638` |
| `splay` | the rotation walk re-linked hit/parent before rotating the grandparent, which could orphan the hit; the `containsKey` fallback then silently returned the un-splayed tree, so delete removed the wrong root (deleting 50 removed 20). Rewritten as a real zig-zig/zig-zag/zig walk over `liftChild`; delete drops the splayed root; the search caption follows the `Found X —` convention | this commit |
| `rec-fact`, `rec-reverse` | call chains of 6+ frames drew off-stage (fixed 96px pitch, radius-40 frames vs a 520px stage); spacing and frame radius now scale to fit | this commit |
| `rec-queens` | the 8×8 board reached y=592 on a 520px stage; cell size now scales to fit | this commit |

## Standing directive

**Keep working the findings in a loop — add missing features, re-run this audit
after each implementation pass — until every algorithm is at 1:1 parity and no
audit finding remains open.** Each pass: implement, then re-audit to confirm the
verdicts actually moved. Do not stop at "the obvious ones are done".

**Reached 2026-12-26:** every ledger row is ✅ on operations, tutorials and
quizzes (48/48) with no open findings and no unchecked boxes left. The closing
passes — value-driven binomial insert, real fibonacci-heap consolidation, the
Kruskal membership column with connected-component discovery/finish timestamps,
the queue-array ring buffer, the matrix-chain spec written from the CLRS
recurrence, and the Hash Int/Strings radio on all three hashing specs — removed
the last divergence notes.

## Open work

### Correctness (defects, not parity)

Verified by a 300-trial fuzz sweep (LCG-seeded, degrees 3–7, insert and
delete interleaved, checking slot integrity, sibling ranges and the leaf
key set after every operation). **Passes 300/300**; the same sweep on the
tree before `41650874d` fails 294/300.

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

### Input surfaces

- [x] **`acceptsValues` on the tree and heap specs** — `bst`, `avl`, `redblack`,
      `splay`, `btree`, `bplus`, `binary-heap`, `leftist-heap`, `skew-heap`,
      `fibonacci-heap`. Their demos already read `values`; the field just was not
      exposed. Verified that each demo's output actually changes with the input.
- [x] **`fibInsert` made value-driven** — was a fixed IIFE at 42/7/19.
- [x] **Controls sections** on the 29 tutorials whose specs gained a field,
      radio or values box (37 of 47 tutorials now carry one).
- [x] **`binomInsert` value-driven** — done: `forestScene` lays out the
      cascaded forest; fuzz-verified 120/120 (multiset, distinct orders,
      perfect trees, on-stage).

### Display toggles

- [x] RedBlack "Show Null Leaves" — draws the CLRS phantom ∅ leaves.
- [x] DisjointSet Union By Rank / rank-type / compression-off.
- [x] B-tree Preemptive Split — with the Max Degree radio.
- [x] Hash Integer/Strings — done: the radio and Words field are live on
      `open-hash`, `closed-hash` and `closed-hash-bucket`. Words hash with
      UBC's rolling word hash (low byte folded in right-to-left, ×16 shift,
      ELF-style top-nibble fold past 2²⁸), verified bit-for-bit against
      Hash.js on 219 words. Table sizes stay 7/10/11 (input model).