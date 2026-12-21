A gene is an 8-character string over `A`, `C`, `G`, `T`; a mutation changes one character, and only strings in `bank` are valid intermediate genes (the start is valid even if absent from the bank). We need the minimum number of mutations from `startGene` to `endGene`, or -1. The naive trap is a depth-first search or a greedy walk: without a visited set it can loop forever, and even with one, DFS returns the first path found, not the shortest.

## The key observation

The genes form an unweighted graph: an edge joins two genes that differ in exactly one position, and only bank genes (plus the start) are vertices. Minimum number of mutations is shortest path length, and BFS solves that exactly. The bank has at most 10 entries, so scanning the whole bank for neighbours of a gene is cheap.

## Approach

Queue `(gene, depth)` pairs, starting with `(startGene, 0)`, and a visited set containing the start. Repeatedly pop a pair:

- if `gene == endGene`, return `depth`;
- otherwise scan every bank gene; if it differs from `gene` in exactly one position and has not been visited, enqueue it with `depth + 1` and mark it visited.

If the queue empties without reaching the end, return -1.

```text
queue = [(startGene, 0)]
visited = {startGene}
while queue is not empty:
    gene, depth = queue.pop_front()
    if gene == endGene: return depth
    for next in bank:
        if next not in visited and hamming(gene, next) == 1:
            visited.add(next)
            queue.push_back((next, depth + 1))
return -1
```

BFS explores vertices in non-decreasing order of distance, so the first time `endGene` is dequeued, its depth is the shortest path. Visiting each gene once is safe because a later visit can only have greater depth. Since edges are exactly the legal one-step mutations, BFS distance equals the minimum number of mutations; if the end is never dequeued there is no path.

## Complexity

- **Time:** $O(B^2 \cdot 8)$ with $B = \text{len(bank)} \le 10$ - each of at most $B+1$ vertices scans the bank, and each comparison is 8 characters.
- **Space:** $O(B)$ - queue and visited set.

## Edge cases

- `startGene == endGene`: returns 0 immediately, even if the end is not in the bank.
- `endGene` not in the bank and different from the start: -1.
- Empty bank: -1.
- A bank gene reachable but not connected to the end: BFS exhausts and returns -1.
- Duplicate bank entries: the visited set handles them.
