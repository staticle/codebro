For each spell, count how many potions multiply with it to at least `success`. Spells and potions each have up to `10^5` entries, so checking every pair is `O(n m)` - the naive trap, up to `10^{10}` comparisons. Greedy or hashing tricks do not obviously help because the condition is a product threshold, not equality.

## The key observation

For a fixed spell strength `v`, the condition `v * potion >= success` is monotone in the potion strength: once a potion is strong enough, every stronger one is too. Sort the potions once, then each spell is a binary search for the first potion reaching the threshold. The successful potions are exactly a suffix of the sorted array, so the answer is `m - first_index`.

## Approach

- Sort `potions`.
- For each spell `v`, find the first index whose value is at least the threshold `success / v`. The Python and C++ references pass the floating-point quotient to `bisect_left`/`lower_bound`; the Java reference does a manual binary search comparing `(long) spell * potion >= success`, which avoids floating point entirely.
- Append `m - index` to the result.

```text
potions.sort()
m = len(potions)
ans = []
for v in spells:
    t = ceil(success / v)        # exact: (success + v - 1) // v
    ans.append(m - lower_bound(potions, t))
return ans
```

For positive integers, `potion >= ceil(success / v)` is equivalent to `v * potion >= success`, so the integer threshold used above is exactly the condition. The Python and C++ references use the float quotient `success / v` directly; the exact integer form (or Java's `long` multiplication) avoids any rounding question at the boundary. After sorting, `lower_bound` returns the first potion satisfying it, and every potion from there to the end does too by monotonicity. Hence the count is correct for each spell independently, and the results can be computed in any order.

## Complexity

- **Time:** `O(m log m + n log m)` - one sort plus one binary search per spell.
- **Space:** `O(n)` for the output, `O(1)` extra besides the input sort.

## Edge cases

- `success = 1`: every pair succeeds, so each answer is `m`.
- A spell too weak to ever succeed (`v * maxPotion < success`): `lower_bound` returns `m` and the count is `0`.
- Single potion: each answer is `0` or `1`.
- Duplicate potion strengths: they are contiguous after sorting and all get counted together.
- Large `success` up to `10^{10}` with strengths up to `10^5`: products reach `10^{10}`, which needs 64-bit arithmetic in fixed-width languages - the reason Java casts to `long` and C++ compares via `double`.
- Exact threshold boundaries (`v * potion == success`): counted, since the condition is "at least".
