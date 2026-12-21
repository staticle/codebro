Houses sit in a circle: the first and last are neighbours, and no two adjacent houses may both be robbed. The linear version of this problem has a clean two-state recurrence, and the naive trap is to apply it directly to the circular array - that silently allows robbing house `0` and house `n - 1` together. The constraint that resolves the circle is small but decisive: in any valid plan, at least one of those two houses is skipped.

## The key observation

Split on that fact. If house `0` is skipped, the remaining problem is the linear street `nums[1..n-1]`. If house `n-1` is skipped, it is the linear street `nums[0..n-2]`. Every legal circular plan falls into one of these cases, and every plan from either subproblem is legal on the circle because it never touches both end houses. So the answer is the larger of the two linear answers, with `n = 1` handled separately.

For a linear range, keep two values: `f` is the best total where the last house considered is not robbed, and `g` where it is. For a house worth `x`, skipping it gives `max(f, g)`, while robbing it requires skipping the previous one, giving `f + x`. The answer is `max(f, g)`.

## Approach

```text
rob_range(values):
    f = g = 0
    for x in values:
        f, g = max(f, g), f + x
    return max(f, g)

if len(nums) == 1:
    return nums[0]
return max(rob_range(nums[1:]), rob_range(nums[:-1]))
```

The update must use the old `f` on the right-hand side; simultaneous assignment does that naturally. Each house is processed once per range.

Correctness of the linear recurrence follows by induction: after processing a prefix, `f` and `g` are the optimal totals over that prefix with the last house excluded or included respectively, and the two transitions are exactly the two choices for the next house. Correctness of the circular reduction follows from the case split: any optimal circular plan omits at least one end house, so it is optimal for one of the two ranges, and taking the maximum over both cannot exceed the circular optimum nor fall below it.

## Complexity

- **Time:** `O(n)` - two linear passes over at most `n` houses.
- **Space:** `O(1)` auxiliary.

## Edge cases

- `n = 1`: the single house is its own answer; the two ranges would be empty, which is why it is special-cased.
- `n = 2`: the ranges are single houses, so the answer is `max(nums[0], nums[1])` - correct, since they are adjacent.
- All zeros: answer `0`.
- Large values: sums fit comfortably in a 64-bit integer.
