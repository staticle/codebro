Given side lengths, choose three that form a triangle with non-zero area and maximize the perimeter, or return `0` if none exists. With `n` up to `10^4`, checking all `O(n^3)` triples is the trap; another trap is taking the three largest values without testing the triangle inequality.

## The key observation

For sides `a <= b <= c`, the only non-trivial condition is `a + b > c`; the other two inequalities follow automatically from `c` being the largest. So for a candidate largest side, the best possible partners are the two largest elements below it - if those fail, nothing smaller can succeed.

## Approach

1. Sort the array ascending.
2. Scan `i` from `n-1` down to `2`: if `nums[i-2] + nums[i-1] > nums[i]`, return their sum.
3. Return `0` if the scan exhausts.

```text
sort nums ascending
for i from n-1 down to 2:
    if nums[i-2] + nums[i-1] > nums[i]:
        return nums[i-2] + nums[i-1] + nums[i]
return 0
```

If the check fails at `i`, no triangle can have `nums[i]` as its largest side, because even the two largest possible partners do not satisfy the inequality. If a valid triangle existed with a larger largest side `nums[j]` (`j > i`), the scan would already have succeeded at some index above `i`: its two smaller sides sum to more than `nums[j]`, and that sum is at most `nums[j-1] + nums[j-2]`. At the first success `i`, every valid triangle has its largest side at index at most `i`, and the sum of any three elements from indices `<= i` is at most `nums[i] + nums[i-1] + nums[i-2]` - so no triangle beats the perimeter returned. Degenerate triples with `a + b == c` are correctly rejected because they have zero area.

## Complexity

- **Time:** `O(n log n)` for the sort plus an `O(n)` scan.
- **Space:** `O(1)` extra beyond the sort's own working storage.

## Edge cases

- A degenerate triple like `(1, 1, 2)`: equality is rejected.
- All sides equal: any triple works, returns `3 * value`.
- The three largest sides form a triangle: returned immediately.
- No triangle at all: `0`.
- Duplicate lengths: fine, they are distinct array entries.
- Minimal input of three sides: the loop runs once.
- Values up to `10^6`: the perimeter fits easily in a 32-bit integer.
