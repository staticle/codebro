Can the array be made non-decreasing by changing at most one element? Up to `10^4` entries, so `O(n^2)` rescans would still pass, but the point is to reason in `O(n)`. The naive trap is to just count descents: `[3,4,2,3]` has a single descent and yet no single change fixes it. After the first descent the real question is which side to repair, and there are only two candidates.

## Approach

- Scan adjacent pairs `(a, b) = (nums[i], nums[i+1])`.
- At the first `a > b`:
  - Try lowering the left element: `nums[i] = b`; if the whole array is now sorted, return true.
  - Otherwise restore and raise the right element: `nums[i+1] = a` (the code sets both positions back to `a`); return whether the array is sorted.
- If no descent is found, return true.

```text
for i from 0 to n-2:
    a = nums[i]; b = nums[i+1]
    if a > b:
        nums[i] = b
        if is_sorted(nums): return true
        nums[i] = a; nums[i+1] = a
        return is_sorted(nums)
return true
```

If no descent exists the array is already non-decreasing. At the first descent `a > b`, any valid solution must change `nums[i]` or `nums[i+1]`, since that pair otherwise stays inverted and at most one element may change. If `nums[i]` is the changed one, the best value is `b`: any smaller value `c` is harder on the left neighbor (`nums[i-1] <= c` implies `nums[i-1] <= b`), and `b` is easiest on the right. Symmetrically, if `nums[i+1]` changes, `a` is best: it is easiest for the right neighbor, and the left side already satisfies `nums[i-1] <= a` because this was the first descent. So if neither trial yields a sorted array, no single change does. The first descent is the only one worth repairing - after a successful repair the full sortedness check covers everything else.

## Complexity

- **Time:** `O(n)` - one scan, plus at most two sortedness checks of `O(n)`.
- **Space:** `O(1)` extra; the reference modifies the array in place, so a caller that still needs the original should pass a copy.

## Edge cases

- `n <= 2`: always true.
- Already sorted: true.
- `[4,2,3]`: true - lower `4` to `2`, or raise `2` to `4`.
- `[4,2,1]`: false - both repairs leave a descent.
- `[3,4,2,3]`: false - one descent, but no single repair works.
- `[2,2,1,2,2]`: true - raising the `1` to `2` fixes it.
- Negative values and duplicates: plain comparisons, no special case.

