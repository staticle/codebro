You must perform exactly `k` operations: pick an element `m`, remove it, insert `m + 1`, and add `m` to your score. Maximize the score. The array is small, so simulation would pass, but the structure makes it unnecessary - and the trap is overthinking it as a distribution problem: since the picked element is replaced by a larger one, the best move never gets worse.

## The key observation

Always pick the current maximum. If the maximum is `x` and you pick something smaller `y < x`, you score less immediately, and the resulting array differs only in that `y + 1` replaces `y` while `x` is still available - a state that is element-wise no better than the one after picking `x`, which leaves `x + 1`. By induction, greedy dominates every strategy at every step.

## Approach

So the picks are `max(nums)`, then `max(nums) + 1`, and so on for `k` turns. The rest of the array is irrelevant: the same element is picked repeatedly and grows each time. The score is the arithmetic series `x + (x+1) + ... + (x+k-1)` with `x = max(nums)`, which the reference solution evaluates in closed form as `k*x + k*(k-1)/2`.

```text
x = max(nums)
return k * x + k * (k - 1) / 2
```

Each operation increases the chosen value by one and keeps it in the array, so the maximum available value is non-decreasing; greedy's `i`-th pick is the largest possible at that point. The exchange argument shows no other strategy can beat it turn by turn, and the closed form is just the sum of the first `k` terms starting at `x`.

## Complexity

- **Time:** `O(n)` to find the maximum.
- **Space:** `O(1)`.

## Edge cases

- `k = 1`: the answer is simply the maximum.
- All elements equal: still pick the same element `k` times.
- `k` larger than the array: fine, the element is replaced, not consumed.
- Duplicates: irrelevant, only the maximum matters.
- Single element: trivially the only choice.
