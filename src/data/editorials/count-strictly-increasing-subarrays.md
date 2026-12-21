Count the contiguous subarrays of an array of positive integers that are strictly increasing. With n up to 10^5, checking every subarray is `O(n^2)` - the trap - but the property is local: whether a subarray is increasing depends only on adjacent comparisons.

## The key observation

Fix an ending index `i`. The strictly increasing subarrays ending at `i` are exactly the suffixes of the current increasing run: if the run of consecutive strict increases ending at `i` has length `L`, there are `L` such subarrays (lengths 1 through L). So a single left-to-right pass that tracks `L` counts everything.

## Approach

- `cnt` is the length of the increasing run ending at the previous index; `ans` accumulates the total.
- Start both at 1 for the first element, which forms one subarray.
- For each adjacent pair `(x, y)`: if `x < y`, the run extends (`cnt += 1`); otherwise a new run starts at `y` (`cnt = 1`).
- Add `cnt` to `ans` after each step.

```text
ans = 1
cnt = 1
for (x, y) in adjacent pairs of nums:
    if x < y:
        cnt += 1
    else:
        cnt = 1
    ans += cnt
return ans
```

Invariant: after handling index `i`, `cnt` equals the length of the maximal strictly increasing run ending at `i`. The base is `i = 0` with run length 1. In the step, `nums[i-1] < nums[i]` extends the previous run, and otherwise the run restarts at `i` with length 1. Every subarray ending at `i` is increasing iff it lies inside that run, and there is exactly one for each length from 1 to `cnt`, so `cnt` is the number of new increasing subarrays contributed by `i`. Summing over all `i` counts each subarray exactly once, by its right endpoint. Equivalently, the answer is the sum over maximal increasing runs of `L(L+1)/2`, and the incremental version computes that without ever locating the runs explicitly. Strictness matters: equal neighbors break the run, unlike a non-decreasing variant.

## Complexity

- **Time:** `O(n)` - one pass over adjacent pairs.
- **Space:** `O(1)` beyond the input.

## Edge cases

- `n = 1`: the answer is 1, the lone subarray.
- Equal adjacent values: the run breaks, since the order must be strict.
- Strictly decreasing array: only the n singletons are counted.
- Strictly increasing array: `n(n+1)/2`, which for `n = 10^5` exceeds 32-bit range - accumulate in 64-bit where the signature allows it, as the Rust reference does before casting.
- Duplicates that are not adjacent do not interact; only adjacent comparisons matter.
