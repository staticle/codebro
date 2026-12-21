A bag contains `numOnes` items worth 1, `numZeros` worth 0 and `numNegOnes` worth -1, and we must take exactly `k` items with the largest possible total. The limits are tiny (at most 50 of each), so sorting a materialized multiset or running a DP would pass - but there is nothing to search: the optimal choice is forced by the order of the values.

## Approach

Take the best items first. If `k` fits inside the ones (`numOnes >= k`), the answer is `k`. Otherwise take all ones, then fill with zeros: if the remainder `k - numOnes` fits inside `numZeros`, the answer stays `numOnes`. Otherwise every zero is taken too, and the remaining `k - numOnes - numZeros` items must be -1s, each lowering the total by 1: `numOnes - (k - numOnes - numZeros)`.

```text
if numOnes >= k:
    return k
if numZeros >= k - numOnes:
    return numOnes
return numOnes - (k - numOnes - numZeros)
```

Since `1 > 0 > -1`, any selection of `k` items can be improved or matched by swapping a lower-valued item for a higher-valued one that was left behind. The reference performs exactly those swaps: it takes as many ones as possible, then zeros, then -1s. Its total is therefore maximum, and the three branches cover every relation between `k` and the available counts. Note the answer can be negative when `k` exceeds the ones and zeros combined - the problem asks for the maximum sum, not a non-negative one.

## Complexity

- **Time:** `O(1)` - three comparisons and at most one subtraction.
- **Space:** `O(1)`.

## Edge cases

- `k = 0`: the first branch returns 0.
- `k` equals the total item count: the answer is `numOnes - numNegOnes`.
- `numOnes = 0` and `k > 0`: zeros are taken first; if none, the answer is `-k` at worst.
- No zeros and `k > numOnes`: the third branch returns a negative value, which is correct.
- `k <= numOnes`: all chosen items are ones, answer `k`.
- Plenty of zeros: they never change the sum, so the middle branch returns `numOnes` regardless of how many are taken.
