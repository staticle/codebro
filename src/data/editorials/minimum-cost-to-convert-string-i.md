You must convert `source` into `target` character by character, where a rule `original[i] -> changed[i]` costs `cost[i]`, may be applied to any occurrence, and may be chained. Return the minimum total cost or `-1`. The string length reaches `10^5` while there are at most 2000 rules: the string part is cheap once the cost of converting any letter to any other is known.

## The key observation

The alphabet has only 26 letters, so the rules form a weighted directed graph on 26 nodes. Converting a character may use several intermediate letters (the cheapest `a -> b` might be `a -> c -> b`), so direct-rule lookup is not enough. All-pairs shortest paths on this tiny graph gives the true cost of every letter conversion, after which each position of the string is independent. Greedily applying the cheapest direct rule, or ignoring multi-hop paths, is the naive mistake; duplicate rules with different costs are another.

## Approach

Build a 26x26 matrix with 0 on the diagonal, infinity elsewhere, and `min` over rules for each edge. Run Floyd-Warshall. Then walk the strings in parallel: for each position with `source[i] != target[i]`, add `dist[source[i]][target[i]]`, returning `-1` as soon as a needed entry is still infinite.

```text
dist = 26 x 26 of infinity
for c in 0..25:
    dist[c][c] = 0
for each rule (x, y, z):
    dist[x][y] = min(dist[x][y], z)
for k in 0..25:
    for i in 0..25:
        for j in 0..25:
            dist[i][j] = min(dist[i][j], dist[i][k] + dist[k][j])
ans = 0
for i in 0..n-1:
    if source[i] != target[i]:
        d = dist[source[i]][target[i]]
        if d == infinity: return -1
        ans += d
return ans
```

Floyd-Warshall maintains the invariant that after processing intermediate letter `k`, `dist[i][j]` is the cheapest conversion from `i` to `j` using only intermediates among the processed letters; at the end it is the global cheapest. Any conversion of a position costs at least that shortest path, and it can be achieved, so summing gives the minimum. Positions are independent because an operation changes one character without touching the others, and an infinite entry means no sequence of rules connects the letters, making conversion impossible.

## Complexity

- **Time:** `O(26^3 + n)`, dominated by Floyd-Warshall.
- **Space:** `O(26^2)` for the matrix.

## Edge cases

- `source == target`: the answer is 0.
- A position whose letters already match: skipped at cost 0.
- Unreachable pair: return `-1`.
- Duplicate rules with different costs: the minimum edge is kept.
- A multi-hop route cheaper than the direct rule: handled by Floyd-Warshall.
- The total can exceed 32-bit range (up to about `2.5 * 10^12` here): use 64-bit arithmetic.
