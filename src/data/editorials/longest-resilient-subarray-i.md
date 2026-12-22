A subarray is resilient when deleting any one of its elements leaves a sum divisible by `k`. With `n <= 2500` and `k <= 10^5`, checking every subarray and every deletion runs in $O(n^3)$ - or $O(n^2)$ with prefix sums - which is the obvious trap: the condition looks like it needs information about every position, but it collapses into a condition on residues and length.

## The key observation

Let the subarray have sum `S` and length `m`. Deleting position `p` leaves `S - a[p]`, so resilience means `a[p] ≡ S (mod k)` for every element. In particular all elements share one residue `c`, and then `S ≡ m * c (mod k)`, so the condition becomes `c ≡ m * c`, i.e. `c * (m - 1) ≡ 0 (mod k)`. Conversely, if every element is `c` and `c * (m - 1) ≡ 0`, then `S ≡ c` and every deletion is divisible. A resilient subarray is exactly a contiguous block of equal residues whose length satisfies that congruence.

## Approach

Scan left to right, maintaining `cnt`, the length of the current run of equal residues (`nums[i] % k`). On each element `x = nums[i] % k`, extend the run when the previous residue matches, otherwise reset `cnt = 1`. Then test the run prefix ending here: if `x * (cnt - 1) % k == 0`, update the answer with `cnt`. Any resilient subarray lies inside a maximal run, and as the run grows every prefix length `1 .. L` is tested, so the longest valid length inside a run is found; the maximum over all tested prefixes is the answer.

```text
ans = 0
cnt = 0
for i, x in nums:
    x = x % k
    if i > 0 and nums[i-1] % k == x:
        cnt += 1
    else:
        cnt = 1
    if x * (cnt - 1) % k == 0:
        ans = max(ans, cnt)
return ans
```

The invariant is that after processing index `i`, `cnt` is the length of the maximal equal-residue run ending at `i`, and `ans` is the largest resilient length seen so far. The congruence test is exactly the resilience criterion for that run prefix, so no resilient subarray is missed, and every candidate tested is genuinely resilient. A length-1 block always passes (`x * 0 = 0`), matching the definition that the empty remaining sum is divisible.

## Complexity

- **Time:** $O(n)$ - one pass, constant work per element.
- **Space:** $O(1)$ - two counters.

## Edge cases

- `k = 1`: every residue is 0, the whole array is one run, and the answer is `n`.
- Length 1: always resilient, so the answer is at least 1.
- A long run may have only shorter valid prefixes: with `k = 6` and residue 2, lengths must satisfy `m ≡ 1 (mod 3)`, so a run of 5 contributes 4.
- Residue 0 runs: the congruence holds for every length, so the full run counts.
