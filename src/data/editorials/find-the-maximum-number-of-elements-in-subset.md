Pick a subset of `nums` that can be arranged as `[x, x^2, x^4, ..., x^{k/2}, x^k, x^{k/2}, ..., x^2, x]` for some power of two `k`, and maximize its size. The order in `nums` is irrelevant - only multiplicities matter - and the naive trap is to treat it as a subsequence problem, or to forget that `1` behaves differently from every other value.

## The key observation

The pattern is a chain of levels $x, x^2, x^4, \ldots$ read outward-in: every level except the top appears twice, the top once. So for a fixed smallest element `x`, the best subset is obtained by squaring as long as a level has at least two copies. The value `1` is the exception: $1^2 = 1$, so the chain never grows and the pattern is just an odd number of 1s - the largest odd count not exceeding `cnt[1]`.

## Approach

Count frequencies, handle 1 separately, then start a walk from every other distinct value.

```text
cnt = Counter(nums)
ans = cnt[1] if cnt[1] is odd else cnt[1] - 1
for x in distinct values != 1:
    t = 0
    while cnt[x] > 1:
        x = x * x
        t += 2
    t += 1 if cnt[x] else -1
    ans = max(ans, t)
return ans
```

The `while` uses a pair at every level; when it stops, `x` has 0 or 1 copies. If it has one, it is the top of the pattern. If it has none, the last pair cannot be completed and its second copy is dropped, hence the `-1`.

Correctness: any valid subset has a smallest element `x`, and all of its elements are $x^{2^j}$ with multiplicity at most 2 except the top. For fixed `x` the walk goes exactly as deep as the counts allow, producing the longest such chain, and taking the maximum over all `x` (plus the 1 case) covers every possible subset.

## Complexity

- **Time:** $O(n)$ expected for counting, plus at most 30 squarings per distinct value.
- **Space:** $O(d)$ for the frequency map, with `d` distinct values.

## Edge cases

- No 1s: the initial `-1` is always beaten by some chain of length at least 1.
- `cnt[1]` even: use `cnt[1] - 1` ones.
- `[2,2]`: the second 2 has no 4 to complete the pattern, answer 1.
- Squaring can overflow 32 bits (use 64-bit); once `x` exceeds $\sqrt{10^9}$ the map lookup simply misses.
- All values distinct: every chain has length 1.
