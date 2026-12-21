We must turn every character of a binary string `s` (length up to $10^5$) into `'1'`, where one operation flips exactly `k` distinct indices. The obvious traps are a BFS over string states (there are $2^n$ of them) and a greedy parity argument alone, which is insufficient: reachability depends jointly on `n`, `k` and the current zero count - `"101"` with `k = 2` is impossible. The key reduction is that only the number of zeros matters, not their positions.

## Approach

Let `z` be the zero count. An operation flips `j` zeros to ones and `k - j` ones to zeros, feasible when $0 \le j \le \min(z, k)$ and $k - j \le n - z$. The new zero count is $z' = z + k - 2j$, so the reachable successors form one contiguous range stepping by two: $l = z + k - 2\min(z, k)$ and $r = z + k - 2\max(k - n + z,\, 0)$. Run a BFS over zero counts from `z0 = s.count('0')`, one level per operation; the first time `0` is reached, the level is the answer.

Visited bookkeeping uses two sets indexed by parity: every successor satisfies $z' \equiv z + k \pmod 2$, so a count's parity is known before it is generated. A count is removed from its set when enqueued, giving an amortized $O(1)$ visited test and guaranteeing each count is expanded once. The inner loop walks `[l, r]` in steps of two and enqueues what it finds.

```text
z0 = number of '0' in s
unvisited[0], unvisited[1] = all integers 0..n split by parity
remove z0 from unvisited[z0 % 2]
queue = [z0]; ops = 0
while queue not empty:
    for cur in queue, level by level:
        if cur == 0:
            return ops
        l = cur + k - 2 * min(cur, k)
        r = cur + k - 2 * max(k - n + cur, 0)
        for v from l to r step 2:
            if v in unvisited[v % 2]:
                remove v from unvisited[v % 2]
                enqueue v
    ops += 1
return -1
```

The feasible-`j` interval is characterized exactly by the two bounds, so `[l, r]` stepped by two enumerates precisely the one-step reachable zero counts - no successor is missed or invented. The parity buckets are sound because every transition shifts the count by $k - 2j \equiv k \pmod 2$. Removing a count at enqueue time means BFS expands each state once, so the first pop of `0` sits at minimum depth; an exhausted queue proves `0` unreachable, making `-1` correct.

## Complexity

- **Time:** each of the `O(n)` counts is expanded once; an expansion scans its reachable interval, so `O(n * min(k, n-k))` in the worst case.
- **Space:** `O(n)` for the queue and the two parity sets.

## Edge cases

- `s` already all ones: `z0 = 0`, returned as `0` on the first pop.
- `k = n`: the transition collapses to $z' = n - z$, so only an all-zeros or all-ones string can finish.
- Even `k` preserves the parity of `z`; odd `k` flips it - the buckets handle both.
- Impossible instances (e.g. `"101"`, `k = 2`) drain the queue and return `-1`.
- The start is pre-removed from its bucket so it is never re-expanded.
