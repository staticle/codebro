The array should be a permutation of `1..n`, but one value was duplicated and, as a result, another is missing. Return `[duplicate, missing]`. Sorting solves it in `O(n log n)` and a frequency array in `O(n)` space; the reference keeps `O(n)` expected time using two sums plus a set, and the arithmetic makes the two unknown values fall out directly.

## Approach

- `expected = n(n+1)/2` is the sum of `1..n`.
- `total = sum(nums)` counts the duplicate twice and the missing value zero times.
- `distinct = sum(set(nums))`: the set contains every value once, so it equals `expected` minus the missing value.
- Then `duplicate = total - distinct` and `missing = expected - distinct`.

```text
n = len(nums)
expected = n * (n + 1) / 2
total = sum(nums)
distinct = sum(set(nums))
return [total - distinct, expected - distinct]
```

Let `d` be the duplicated value and `m` the missing one. As a multiset, `nums` is `{1..n}` with `m` removed and `d` added, so `total = expected - m + d`. The set drops the repeated copy, so `distinct = expected - m`. Subtracting gives `total - distinct = d` and `expected - distinct = m`. Both values lie in `1..n` and `d != m`, so the pair is unambiguous and already ordered as required.

## Complexity

- **Time:** `O(n)` expected - one pass to sum, one to build the set.
- **Space:** `O(n)` for the set of distinct values.

## Edge cases

- `[1,1]`: expected `3`, distinct `1`, total `2`, giving `[1, 2]`.
- Duplicate is `n` or missing is `1`: the formulas handle the ends without special cases.
- `n = 2`: the input is `[1,1]` or `[2,2]`.
- Sums: with `n <= 10^4`, both sums stay below `10^8`, safe in signed 32-bit; use 64-bit if `n` grows.
- An `O(1)`-space alternative is XOR of indices and values, or sign-marking / cyclic placement; the set version trades space for clarity.
