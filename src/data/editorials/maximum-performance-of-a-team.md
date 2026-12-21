You are given `n` engineers, each with a speed and an efficiency, and must choose at most `k` of them to maximize the team's performance: the sum of chosen speeds multiplied by the minimum chosen efficiency. Return it modulo $10^9 + 7$.

The naive traps are enumerating subsets or, for every possible efficiency threshold, rescanning all engineers to pick speeds. With $n$ up to $10^5$ only an $O(n \log n)$ sweep fits.

## The key observation

For any team, the efficiency that multiplies the speed sum is its minimum. Sort engineers by efficiency descending and sweep: when engineer $e$ is processed, everyone already seen has efficiency $\ge e$, so the best team whose minimum efficiency is $e$ is $e$ plus the $k-1$ largest speeds among the seen engineers. A min-heap of the current best speeds maintains that pool in logarithmic time.

## Approach

1. Pair `(speed[i], efficiency[i])` and sort descending by efficiency.
2. Sweep with `tot`, the sum of speeds in the heap, and a min-heap `h`.
3. For each pair `(s, e)`: add `s` to `tot` and update `ans = max(ans, tot * e)` (the current engineer fixes the minimum efficiency); push `s`; if the heap now holds `k` speeds, pop its smallest and subtract it from `tot`, keeping the pool at the $k-1$ best for the next candidate.
4. Return `ans` modulo $10^9 + 7$.

```text
sort (speed[i], efficiency[i]) by efficiency descending
ans = 0, tot = 0, h = min-heap
for (s, e) in sorted:
    tot += s
    ans = max(ans, tot * e)
    push s into h
    if size(h) == k:
        tot -= pop-min(h)
return ans mod (10^9 + 7)
```

Let $T$ be an optimal team and $m$ its member that comes last in the sweep. Everyone else in $T$ precedes $m$, and since $|T| \le k$, the sum of their speeds is a sum of at most $k-1$ earlier speeds - at most the $k-1$ largest, which is exactly what the heap keeps. So when $m$ is processed, `tot * e` is at least the performance of $T$. Conversely, every candidate is an actual team of at most $k$ engineers whose minimum efficiency is the current $e$, so it can never exceed the optimum. The two bounds meet.

The modulo is applied only at the end: the exact maximum can reach $10^5 \cdot 10^5 \cdot 10^8 = 10^{18}$, which fits in 64 bits, while reducing before comparing would break the maximum.

## Complexity

- **Time:** $O(n \log n)$ - sorting, plus $n$ heap operations on a heap of size at most $k$.
- **Space:** $O(n)$ for the sorted pairs and $O(k)$ for the heap.

## Edge cases

- `k = 1`: each candidate is one engineer, so the answer is $\max(\text{speed} \cdot \text{efficiency})$.
- `k = n`: the heap never discards before the end, so the whole pool is considered.
- Ties in efficiency: order among equals does not matter - each is still a valid minimum when processed.
- `n = 1`: returns `speed[0] * efficiency[0]` modulo.
