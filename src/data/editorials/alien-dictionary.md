The words are claimed to be sorted by an unknown alphabet, and we must recover one valid letter order - any of them - or return the empty string if the claim is impossible. The naive trap is comparing only the first letters of adjacent words: the ordering constraint comes from the first *differing* position, and a word that is a prefix of the one before it is itself a contradiction. Constraints are small (100 words of 100 characters), so an explicit graph is fine.

## Approach

First collect every letter that appears. Then, for each adjacent pair `(a, b)`:

- If `a` is longer than `b` and begins with `b`, the order is impossible: `b` should have come first. Return `""`.
- Otherwise scan columns until the first difference. That difference says `a[j] < b[j]`, so add an edge `a[j] -> b[j]` and stop scanning this pair. If the opposite edge already exists, the two constraints contradict each other and we can return `""` immediately.

After all pairs, compute an in-degree for every present letter by counting incoming edges from other present letters (scanning the boolean matrix deduplicates repeated constraints). Run Kahn's algorithm: start from present letters with in-degree zero, repeatedly pop a letter into the answer and decrement its successors, enqueuing any that reach zero. If the answer contains fewer letters than were present, the graph has a cycle, so no order exists; otherwise any topological order is a valid alphabet.

```text
present = letters appearing in words
edges = 26 x 26 booleans
for each adjacent pair (a, b):
    if len(a) > len(b) and a starts with b: return ""
    for j in 0 .. min(len(a), len(b)) - 1:
        if a[j] != b[j]:
            if edges[b[j]][a[j]]: return ""
            edges[a[j]][b[j]] = true
            break
indegree[v] = number of present u != v with edges[u][v]
queue = present letters with indegree 0
order = []
while queue is not empty:
    u = queue.pop()
    order.append(u)
    for each present v with edges[u][v]:
        if --indegree[v] == 0: queue.push(v)
return order if len(order) == count(present) else ""
```

Every edge is a necessary constraint: sorted words with a first difference at `j` force `a[j]` before `b[j]`, and a longer word before its prefix would violate lexicographic order. A total order satisfying all constraints exists exactly when the graph is acyclic, which Kahn's algorithm detects by whether it can emit every present letter. Any emitted order respects every edge, so it is a valid alien alphabet.

## Complexity

- **Time:** `O(C + 26^2)` where `C` is the total number of characters - building edges is linear in the input, and the graph has at most 26 vertices.
- **Space:** `O(26^2 + 26)` for the adjacency matrix, letter set, in-degrees, and queue.

## Edge cases

- `["z", "x", "z"]`: the pair `x, z` adds the reverse edge, so the immediate check returns `""`.
- `["abc", "ab"]`: prefix violation, `""`.
- A single word: every letter is present with no edges, and any order is returned.
- Duplicate adjacent words: equal, so no edge is added.
- Letters with no constraints: they start with in-degree zero and are emitted too.
- All 26 letters: the matrix is fully used, and the length check still decides cycles.
