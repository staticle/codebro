Split a binary string into three non-empty parts with the same number of ones in each, and count the ways modulo `10^9 + 7`. Trying all pairs of cut points is `O(n^2)`; counting the ones first reduces the answer to a product of two gap sizes. The parts must be non-empty, but with three parts that is automatic once the cuts are proper.

## Approach

- Count the total ones. If it is not divisible by three, return `0`.
- If there are no ones, any two of the `n-1` gaps between characters work: `(n-1)(n-2)/2` modulo the prime.
- Otherwise each part must contain exactly `cnt = ones/3` ones.
- `find(x)` scans the string and returns the index of the `x`-th one.
- Let `i1 = find(cnt)`, `i2 = find(cnt+1)`, `j1 = find(2*cnt)`, `j2 = find(2*cnt+1)`.
- Return `(i2 - i1) * (j2 - j1)` modulo the prime.

```text
ones = count of '1' in s
if ones % 3 != 0: return 0
if ones == 0: return (n-1)*(n-2)/2 mod M
cnt = ones / 3
find(x): scan s, return the index where the running one-count first reaches x
i1 = find(cnt); i2 = find(cnt+1)
j1 = find(2*cnt); j2 = find(2*cnt+1)
return (i2 - i1) * (j2 - j1) mod M
```

The first part must end with exactly `cnt` ones, so the first cut lies after the `cnt`-th one (index at least `i1`) and before the `cnt+1`-th one (index less than `i2`). Every position in between is a zero, so all `i2 - i1` choices keep the first part's count unchanged. Symmetrically, after the first cut the second cut has `j2 - j1` choices, and the two choices are independent, giving the product. Each part is non-empty: the first cut is at least `i1 >= 0`, the second part contains the `cnt+1`-th one, and the third contains the `2cnt+1`-th one, which exists because there are `3cnt` ones. With no ones, every pair of distinct gaps yields a valid split, counted by `C(n-1, 2)`.

## Complexity

- **Time:** `O(n)` - a constant number of scans.
- **Space:** `O(1)` - counters only.

## Edge cases

- Ones not divisible by three: `0`.
- All zeros: `(n-1)(n-2)/2`.
- `n = 3`: one or zero ways depending on the string, e.g. `"111"` gives `1`.
- All ones: requires `n` divisible by three; the gaps collapse to a single split.
- Multiplication can exceed 32 bits: reduce modulo the prime after the product.
