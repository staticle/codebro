Given three side lengths `nums`, return `"equilateral"`, `"isosceles"`, `"scalene"` or `"none"`. There are exactly three sides, each between 1 and 100, so this is a fixed amount of arithmetic. The naive trap is to classify before validating: `[1, 1, 3]` has two equal sides but is no triangle at all, and `[1, 2, 3]` is degenerate - the two shorter sides exactly cover the longest one, enclosing no area. A second trap is checking all three triangle inequalities in an ad-hoc order when sorting makes one check sufficient.

## Approach

Sort the sides. The triangle inequality then only needs testing on the largest side: `nums[0] + nums[1] > nums[2]`. If that fails, return `"none"`. Otherwise classify by equality patterns: all three equal is equilateral (detected by `nums[0] == nums[2]` once sorted), any equal pair is isosceles, and nothing equal is scalene.

```text
sort nums
if nums[0] + nums[1] <= nums[2]: return "none"
if nums[0] == nums[2]: return "equilateral"
if nums[0] == nums[1] or nums[1] == nums[2]: return "isosceles"
return "scalene"
```

After sorting, `s2` is the largest side, so `s0 + s2 > s1` and `s1 + s2 > s0` hold automatically for positive sides - only `s0 + s1 > s2` can fail. The strict inequality is the whole subtlety: equality means the three points are collinear, which LeetCode counts as `"none"`, so rejection uses `<=`. For classification, sorted order means equal values are adjacent: `s0 == s2` implies all three equal, and either `s0 == s1` or `s1 == s2` catches exactly the two-equal case. Every branch therefore returns the string that matches the definition.

## Complexity

- **Time:** `O(1)` - sorting three elements and a constant number of comparisons.
- **Space:** `O(1)`.

## Edge cases

- `[1, 1, 3]`: two equal sides, but `1 + 1 <= 3`, so `"none"`.
- `[1, 2, 3]`: degenerate line, `"none"` - equality is not a triangle.
- `[3, 3, 3]`: `"equilateral"`.
- `[3, 3, 4]` or `[3, 4, 4]`: `"isosceles"`.
- `[3, 4, 5]`: `"scalene"`.
- Repeated sides cannot fool the classification because sorting groups them together.
