For each index `i`, count indices `j > i` whose parity differs from `nums[i]`'s. This is the parity-only shadow of the smaller-elements problem: no value comparisons, just "how many opposite-parity elements sit to the right". With $n \le 100$ an $O(n^2)$ recount would pass, but the reference solution answers every index in one linear pass with a suffix-count invariant, which is the form that generalizes.

## The key observation

Start with the total count of each parity. Sweeping left to right, when the sweep reaches index `i`, the element `nums[i]` is no longer "to the right" - so remove it from the tally first, and the remaining count of the opposite parity is exactly the number of opposite-parity elements strictly after `i`. One decrement per index replaces any inner loop.

## Approach

- Tally `cnt[0]` and `cnt[1]` over the whole array.
- Sweep `i` from left to right: decrement `cnt[x & 1]` (remove the current element from the right-side tally), then set `ans[i] = cnt[x & 1 ^ 1]`.

```text
cnt = [0, 0]
for x in nums:
    cnt[x & 1] += 1
ans = [0] * len(nums)
for i, x in enumerate(nums):
    cnt[x & 1] -= 1
    ans[i] = cnt[x & 1 ^ 1]
return ans
```

The invariant is that at the start of iteration `i`, `cnt[p]` equals the number of elements with parity `p` at indices `> i` — the full-array tally minus everything already removed. Decrementing `nums[i]`'s own bucket before reading preserves it, and the opposite bucket is precisely the answer, since the score counts only opposite-parity `j > i`. Each index is processed once, and the final iteration leaves `cnt` all zero, consistent with the last index having score `0`.

## Complexity

- **Time:** $O(n)$ - two passes, no inner loop.
- **Space:** $O(1)$ beyond the answer array.

## Edge cases

- Single element: the decrement empties the tally, answer `[0]`.
- All elements share one parity: the opposite bucket stays `0`, all scores zero.
- Last index: always `0`, nothing is to its right.
- Mixed alternating parity, e.g. `[1, 2, 3, 4]`: scores `[2, 1, 1, 0]`, each readable off the running tally.
- Values up to 100: parity is just `x & 1`; no sorting or compression needed here.