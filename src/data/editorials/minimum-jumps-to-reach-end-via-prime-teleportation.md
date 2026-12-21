Starting at index `0` of an array `nums` of length up to `10^5`, reach index `n - 1` in the fewest jumps. From index `i` you may step to `i ± 1`, or, if `nums[i]` is a prime `p`, teleport to any index `j` whose value is divisible by `p`. Minimum jumps on an unweighted graph screams BFS, but the teleport edges are dense: a single prime can link `O(n)` indices, and re-enumerating the same group from every index that shares the value would degrade BFS toward `O(n^2)`.

## The key observation

A teleport group needs to be enumerated only once. Build, for each prime, the list of indices whose value it divides; when the first index with that prime value is expanded, the whole group is scanned and marked, so clearing the list afterward makes every later expansion of the same prime free — BFS loses nothing because the first enumeration already visited every target.

## Approach

- Sieve the distinct prime factors of every value up to `10^6`: for each prime `i` (detected because `factors[i]` is still empty), push `i` into `factors[j]` for every multiple `j` of `i`.
- Build `g`: prime → list of indices `i` with that prime dividing `nums[i]`.
- Run a layered BFS from index `0`. Each expanded index offers `i + 1`, `i - 1` when in bounds, and the members of `g[nums[i]]`; after expanding an index, clear `g[nums[i]]`. Return the layer counter when `n - 1` is dequeued.

```text
factors[j] = list of primes dividing j        (sieve over multiples of each prime)
g = map: prime p -> indices i with p | nums[i]
vis[0] = true
q = [0]
ans = 0
while q not empty:
    nq = []
    for i in q:
        if i == n - 1:
            return ans
        targets = g[nums[i]] + [i + 1] + ([i - 1] if i > 0 else [])
        for j in targets:
            if not vis[j]:
                vis[j] = true
                nq.append(j)
        g[nums[i]].clear()
    q = nq
    ans += 1
```

Layered BFS is correct because every edge costs one jump: all indices first reached in layer `k` are exactly those at distance `k`, and the check against `n - 1` happens when a node is dequeued, so `ans` is the minimum jump count. The clearing trick preserves completeness — the first expansion of a prime group enumerates all of its members and marks them visited, so subsequent indices carrying the same prime value genuinely have no new teleport targets. Self-teleport (`j == i`) is excluded for free because `i` is already visited. The `i + 1` push is only ever made from indices below `n - 1`, since reaching `n - 1` returns immediately, so the out-of-bounds index `n` never enters the queue.

## Complexity

- **Time:** `O(M log log M + n)` with `M = 10^6` — the sieve dominates; each index contributes at most one group scan thanks to clearing, and each value has at most a handful of distinct primes.
- **Space:** `O(M + n)` for the factor lists, the map, and the visited array.

## Edge cases

- `n = 1`: index `0` is already `n - 1`, so the answer is `0`.
- Value `1` anywhere: `factors[1]` is empty, so it never teleports.
- A prime shared by thousands of indices: its group is scanned once and cleared.
- `nums[0]` prime with many multiples elsewhere: the first expansion alone may reach most of the array.
- No teleports available at all: the answer degenerates to `n - 1` adjacent steps.