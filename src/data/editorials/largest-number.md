Given non-negative integers, concatenate them in the order that yields the largest possible number, and return it as a string because it can exceed any integer type. Sorting is the obvious idea, but neither natural order works: sorting `[3, 30]` by value descending gives `303` while `330` is larger, and plain lexicographic string order fails elsewhere - `[3, 30, 34, 5, 9]` lexicographically becomes `9534303`, but `9534330` is bigger. The comparison must ask which order of a pair concatenates larger.

## The key observation

For two strings `a` and `b`, place `a` first exactly when `a + b > b + a`. This judges the pair exactly as the final concatenation would see it. The comparator is transitive, so a comparison sort can order the whole list with it.

## Approach

1. Convert every number to its string form.
2. Sort descending by the pairwise rule - in Python with `cmp_to_key`, returning `1` when `a + b < b + a`; in Java comparing `b + a` against `a + b`.
3. If the first element is `"0"`, every element is zero, so return `"0"` instead of a string of zeros.
4. Join and return.

```text
strs = [str(v) for v in nums]
sort strs so that a comes before b iff a + b > b + a
if strs[0] == "0": return "0"
return concatenate(strs)
```

Why the sorted order is optimal: take any arrangement and two adjacent entries `x, y` with `x + y < y + x`. Swapping just them leaves the prefix and suffix untouched and strictly increases the whole string, so such an arrangement cannot be optimal. Hence in an optimal arrangement every adjacent pair satisfies `a + b >= b + a`, and by transitivity of the comparator the entire sequence is sorted by it. Any correct comparison sort produces such an order (ties are interchangeable), so its concatenation is optimal. The zero check is sound because a nonzero string starts with a nonzero digit, and `x + "0" > "0" + x` for it, so `"0"` can only come first when all entries are zero.

## Complexity

- **Time:** `O(n log n)` comparisons, each comparing strings of at most 10 characters - `O(n log n * L)` with `L <= 10`, effectively `O(n log n)`.
- **Space:** `O(nL)` for the string copies.

## Edge cases

- `[0, 0]`: returns `"0"`, not `"00"`.
- A single element: returned as its string.
- `[10, 2]`: `"210"`, because `210 > 102`.
- `[3, 30]`: `"330"`.
- Values up to `10^9`: strings avoid overflow.
