Choose any subsequence of `nums`, reindex it, and maximize the sum of elements at even positions minus the sum at odd positions. With $10^5$ elements, enumerating subsequences is hopeless, and it is easy to believe the optimal choice must be contiguous or every other element - both false: skipping freely is exactly what lets `[4,2,5,3]` score 7 by taking `[4,2,5]`. The values are positive, so the empty subsequence (score 0) is never the answer.

## The key observation

The sign of the next chosen element depends only on the parity of the subsequence length so far. So the whole prefix can be summarized by two numbers: the best alternating sum of a chosen subsequence whose next element would be added (even length), and the best for one whose next element would be subtracted (odd length).

## Approach

Sweep left to right with `add = sub = 0` (the empty subsequence belongs to both). For each `x`, either skip it - keeping `add`/`sub` - or append it: `x` lands at index `len` of the subsequence, so appending to an even-length sequence adds `x` (`add + x`) and appending to an odd-length one subtracts it (`sub - x`). Take the maximum for each state, using the old values for both transitions.

```text
add = 0    # best sum, even length: next element would be added
sub = 0    # best sum, odd length: next element would be subtracted
for x in nums:
    new_add = max(add, sub - x)
    new_sub = max(sub, add + x)
    add, sub = new_add, new_sub
return max(add, sub)
```

Invariant: after a prefix, `add` is the maximum alternating sum over subsequences of that prefix with even length (including empty) and `sub` over odd length. For the next element each subsequence either skips it or appends it, which flips parity and adds or subtracts `x` - exactly the two transitions - so the invariant is preserved by induction. At the end every subsequence is even- or odd-length, and the larger state is the global maximum. Equivalently the answer telescopes to `nums[0] + sum(max(0, nums[i] - nums[i-1]))`, which the DP derives.

## Complexity

- **Time:** $O(n)$ - one pass with constant work per element.
- **Space:** $O(1)$ - two running values.

## Edge cases

- Single element: `add = x`, `sub = 0`, answer `x`.
- Strictly increasing (`[5,6,7,8]`): the best is the single maximum, 8.
- All equal: any single element.
- Sharp drops (`[4,2,5,3]`): taking the drop as a subtracted term can pay off, as in 7.
- Both states must be updated from the old values; updating `add` in place first would corrupt `new_sub`.
- Zero values (outside the constraints) would tie with the empty subsequence, which the `max` with 0 already allows.
