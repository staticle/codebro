A ship has an `n x n` cargo deck, each cell holds exactly one container of weight `w`, and the total loaded weight may not exceed `maxWeight`. Return the maximum number of containers that fit. The inputs are small (`n, w <= 1000`, `maxWeight <= 10^9`), so the temptation is to simulate filling cells row by row while subtracting from the remaining capacity. That works but is unnecessary, and the common wrong answer is to return `maxWeight / w` alone, ignoring that the deck only has `n^2` cells. The reverse mistake - returning `n^2` - ignores the weight limit. One practical note: `n * n * w` can reach `10^9` here, which fits a signed 32-bit integer, but in general this product should be computed in a wide type.

## The key observation

The two limits are independent. Space allows at most `n^2` containers; weight allows at most `floor(maxWeight / w)`. Every loaded container counts against both, so the answer is simply the smaller of the two.

## Approach

The reference solution is a one-liner:

```text
return min(n * n * w, maxWeight) / w
```

Writing `C = n^2`, `W = maxWeight` and `B = floor(W / w)`, this expression equals `min(C, B)`. If `C <= B` then `C * w <= W`, so `min(C * w, W) = C * w` and dividing by `w` gives `C`. If `C > B`, then `C * w > W`, so `min(C * w, W) = W` and integer division gives `B`. Either way we get `min(C, B)`, the smaller of the two caps.

Any valid loading has at most `C` containers because each needs a cell, and at most `B` because `count * w <= W`. So `min(C, B)` is an upper bound. It is also achievable: fill any `min(C, B)` cells - there are enough cells, and the total weight is `min(C, B) * w <= W` by definition of `B`. The bound is tight and the formula computes it.

## Complexity

- **Time:** `O(1)` - a multiplication, a comparison and a division.
- **Space:** `O(1)`.

## Edge cases

- `maxWeight < w`: the division yields 0, no container fits.
- Very large capacity: the deck limit wins and the answer is `n^2`.
- `w = 1`: the answer is `min(n^2, maxWeight)`.
- Exact multiples: `n = 2, w = 3, maxWeight = 15` gives `min(12, 15) / 3 = 4`.
- Weight-limited case: `n = 3, w = 5, maxWeight = 20` gives `min(45, 20) / 5 = 4`.
- `n = 1`: at most one container fits.
