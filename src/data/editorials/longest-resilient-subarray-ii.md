The same resilience condition, now with `n` up to $10^5$: a subarray is resilient when deleting any element leaves a sum divisible by `k`. The $O(n^2)$ "check every subarray with prefix sums" approach that fits the easy version is hopeless here, so the solution has to exploit the structure of the condition rather than scan more cleverly.

## The key observation

For a subarray of length `m` and sum `S`, deleting `a[p]` leaves `S - a[p]`, so every element must be congruent to `S` modulo `k`. All elements therefore share a residue `c`, and `S ≡ m * c`, which reduces the condition to `c * (m - 1) ≡ 0 (mod k)`. Conversely, that congruence plus a uniform residue guarantees resilience. The problem becomes: find the longest run of equal residues whose length passes the congruence - a purely local property.

## Approach

Walk the array once, tracking the current run of equal residues `x = nums[i] % k` in `cnt`, resetting to 1 when the residue changes. After extending the run, if `x * (cnt - 1) % k == 0`, the current run prefix is resilient and updates the answer. In the Java reference the multiplication is cast to `long`: `x` can be close to $10^5$ and `cnt - 1` too, so the product reaches $10^{10}$ and overflows a 32-bit `int`.

```text
ans = 0
cnt = 0
for i, x in nums:
    x = x % k
    if i > 0 and nums[i-1] % k == x:
        cnt += 1
    else:
        cnt = 1
    if (long) x * (cnt - 1) % k == 0:
        ans = max(ans, cnt)
return ans
```

The invariant: after index `i`, `cnt` is the length of the equal-residue run ending at `i` and `ans` is the best resilient length discovered. Every resilient subarray has a length that is tested while its run grows, so none is skipped; every tested prefix satisfies the exact criterion, so `ans` never overcounts. The one-pass scan therefore returns the true maximum.

## Complexity

- **Time:** $O(n)$ - a single pass with constant work per element.
- **Space:** $O(1)$ - two counters.

## Edge cases

- `k = 1`: all residues are 0 and the entire array answers.
- Single element: `x * 0 = 0`, always resilient.
- Long runs needing sparse lengths: `k = 6`, residue 2 admits lengths 1, 4, 7, ...; the scan tests each prefix so the largest admissible one wins.
- Overflow: `x * (cnt - 1)` must be computed in 64 bits in languages with fixed-width integers.
