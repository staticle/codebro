Given a tree on `n` nodes labeled `1..n`, count unordered pairs whose path contains exactly one prime label. With `n` up to 10^5, running a DFS from every node is the naive `O(n^2)` trap, and counting paths with "at least one" prime instead of exactly one overcounts badly: a path through two primes is invalid.

## The key observation

Delete the prime-labeled nodes. What remains is a forest of connected regions made only of non-prime nodes. Every valid path contains exactly one prime `p`, and the path minus `p` is at most two arms, each lying entirely inside a non-prime region adjacent to `p` (an arm may be empty, meaning the endpoint is `p` itself). So the answer is a sum of local pairings around each prime.

## Approach

- Sieve the primes up to `n` once.
- Union-find over the non-prime nodes: for each edge `(u, v)` where neither endpoint is prime, union them. Region sizes come from the union-find.
- For each prime `p`, walk its neighbors. For every non-prime neighbor `q`, let `cnt` be the size of `q`'s region. Then `cnt` paths run from `p` into that region, and `t * cnt` paths join this region with the previous ones through `p`, where `t` is the number of nodes in previously seen regions. Add both and update `t += cnt`.

```text
sieve primes up to n
uf = union-find over 1..n
for (u, v) in edges:
    if u and v are both non-prime: uf.union(u, v)

ans = 0
for p in 1..n where prime[p]:
    t = 0
    for q in neighbors(p) where not prime[q]:
        cnt = uf.size(q)
        ans += cnt
        ans += t * cnt
        t += cnt
return ans
```

## Correctness

Every valid path has a unique prime `p`, so grouping paths by `p` neither misses nor repeats any. For a fixed `p`, a path through it is determined by its two endpoints: either `p` and any node in one adjacent region (`cnt` choices per region), or one node from each of two distinct regions (`cnt1 * cnt2`). The running `t` counts each unordered pair of distinct regions exactly once, when the later region is processed.

Conversely every counted pair is valid: the two arms contain no primes by construction, and the only prime on the path is `p`. In a tree a region can touch `p` through at most one edge - two edges would close a cycle - so a region is never counted twice for the same `p`.

## Complexity

- **Time:** `O(n α(n))` for the unions and queries, plus an `O(n log log n)` sieve.
- **Space:** `O(n)` for the graph, union-find and prime table.

## Edge cases

- `n = 1`: node `1` is not prime, so there is no path and the answer is `0`.
- All labels prime: no unions happen and no prime has a non-prime neighbor, answer `0`.
- Two adjacent primes: the path holds two primes and is not counted.
- `1` is not prime: a path between `1` and a prime node is valid and is counted through that prime.
- Star-shaped trees: the `t * cnt` term pairs every two branches through the center prime.
