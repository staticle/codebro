Alice has `n` candies, the `i`-th of type `candyType[i]`, and may eat exactly `n / 2` of them (`n` is even). She wants the maximum number of distinct types. With `n` up to $10^4$, the naive trap is to enumerate which candies to eat or to simulate distributions - completely unnecessary, because the answer is bounded from both sides by simple counts.

## Approach

Let `t` be the number of distinct types and `h = n / 2` the number of candies Alice may eat. The answer is:

```text
min(t, h)
```

Two upper bounds force this: she cannot eat more than `h` candies, so she cannot see more than `h` types; and she cannot see more than `t` types because no others exist. Both bounds are attainable:

- If `t >= h`, choose `h` candies of `h` different types.
- If `t < h`, eat one candy of every type, then fill the remaining `h - t` slots with any duplicate candies - there are `n - t >= h - t` of them since `n >= h`.

The reference computes `t` with a hash set (or `set`/`HashSet`/`unordered_set` in other languages) and returns `min(t, len(candyType) >> 1)`.

```text
types = number of distinct values in candyType
return min(types, len(candyType) >> 1)
```

The correctness argument is the pair of bounds plus the constructions above: `min(t, h)` is never exceeded and is always achieved, so it is exactly the maximum. Note that the right shift is integer division, so even though the constraints promise `n` is even, an odd-length input rounds down - a single candy gives `h = 0` and the answer `0`.

## Complexity

- **Time:** $O(n)$ expected with a hash set - one pass over the candies; $O(n \log n)$ if the set is replaced by sorting.
- **Space:** $O(t)$ for the set, up to $O(n)$ when all types differ.

## Edge cases

- All candies the same type: `t = 1`, so the answer is `1` (for `n >= 2`).
- All types distinct: `t = n`, so the answer is `h = n / 2`.
- `n = 2`: she eats one candy, answer `1`.
- Many duplicates but few types: the `t` bound wins.
- Very few candies relative to types: the `h` bound wins.
- Odd-length input outside the stated constraints: the shift rounds `h` down, and a singleton yields `0`.
