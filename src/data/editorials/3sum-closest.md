You are given an integer array `nums` and a `target`, and must choose three elements at **distinct indices** whose sum is as close to `target` as possible, returning that sum rather than the triple. With `n` up to 500, there are about 20 million triples: brute force is borderline but wasteful, and it ignores the only structure the input has. The constraint that matters is that the answer is a *sum*, not a set of indices, so after sorting, the sum for a fixed first element is monotone in the remaining pair.

## The key observation

Sort `nums`. Fix the smallest index `i` of a triple and search the suffix with two pointers `j = i + 1` and `k = n - 1`, tracking `t = nums[i] + nums[j] + nums[k]`.

If `t > target`, then for every `j' > j` the sum `nums[i] + nums[j'] + nums[k]` is at least `t`, hence at least as far above the target - those pairs cannot beat `t`. So move `k` inward. If `t < target`, by the symmetric argument every `k' < k` is at least as far below the target, so move `j` outward. If `t == target`, nothing can beat distance zero and we can return immediately.

## Approach

Sort the array. For each `i`, run the two-pointer scan on `nums[i+1..]`, keeping `ans`, the closest sum seen so far (initialized to infinity). Each measured `t` updates `ans` when `|t - target| < |ans - target|`, and the pointer at the end that would only produce worse sums moves inward. Every pair `(j, k)` that could be optimal is measured before being discarded, and the outer loop tries every element as the smallest index of the triple.

```text
sort(nums)
ans = infinity
for i from 0 to n-1:
    j = i + 1
    k = n - 1
    while j < k:
        t = nums[i] + nums[j] + nums[k]
        if t == target: return t
        if |t - target| < |ans - target|: ans = t
        if t > target: k -= 1
        else: j += 1
return ans
```

For a fixed `i`, the invariant is that every discarded pair is dominated by a measured one: when `t > target` we discard `(j', k)` for `j' > j`, all of which have sums `>= t > target`, and symmetrically when `t < target`. The optimal triple for that `i` is therefore never discarded before it is measured, so the best measured sum is the best possible. Taking the best over all `i` gives the global answer. The early return is correct because distance zero is minimal.

## Complexity

- **Time:** `O(n^2)` - the sort costs `O(n log n)`, then the outer loop runs `n` times with an `O(n)` two-pointer scan.
- **Space:** `O(1)` beyond the sort's own storage (`O(log n)` for a typical in-place sort).

## Edge cases

- Exactly three numbers: the single triple is measured and returned.
- All elements equal: every sum is the same, so `ans` never changes after the first measurement.
- Negative values and a negative target: the monotonicity argument only relies on the sorted order, so it still holds.
- Duplicates: indices are distinct, and the two-pointer scan naturally allows equal values at different positions.
- An exact match early in the scan returns immediately; if none exists, the closest sum is returned.
