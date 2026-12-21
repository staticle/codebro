Two baskets of `n` fruits each are equal when their multisets of costs match. A swap exchanges one fruit of `basket1` with one of `basket2`, priced at the smaller of the two costs. Minimize the total cost, or report `-1`. With `n` up to `10^5`, searching over swap sequences is hopeless; the only state that matters is the difference between the two multisets.

## The key observation

Equal fruits already match and never need to move. What remains is a surplus of some values in one basket and a deficit of others. If a value has an odd net difference, its total count across both baskets is odd and the baskets can never match - return `-1`. For a surplus fruit of value `x` and a deficit fruit of value `y`, a direct swap costs `min(x, y)`. Alternatively, if `g` is the globally smallest fruit, two swaps through it - `x` with `g`, then `g` with `y` - cost `2g` and leave `g` balanced. So a pair costs `min(smaller of the pair, 2g)`.

## Approach

- Count `cnt[x] = occurrences in basket1 - occurrences in basket2`.
- Return `-1` if any count is odd.
- Build a list `a` containing `|cnt[x]| / 2` copies of each `x`, then sort it.
- Pair the `i`-th smallest entry with the `i`-th largest; the smaller member of each pair lies in the first half.
- Return the sum of `min(a[i], 2g)` over the first half.

```text
cnt = Counter()
for (x, y) in zip(basket1, basket2):
    cnt[x] += 1
    cnt[y] -= 1
g = min(cnt)              # smallest fruit value in either basket
a = []
for x, d in cnt.items():
    if d % 2 != 0:
        return -1
    a.extend([x] * (abs(d) // 2))
a.sort()
m = len(a) // 2
return sum(min(x, 2 * g) for x in a[:m])
```

The net count of a value has the same parity as its total number of fruits in both baskets, and swaps never change that total, so an odd difference is unfixable and an even one is not. The list `a` holds one entry per unit of imbalance on each side: a swap consumes one entry from a surplus and one from a deficit, so exactly `len(a)/2` swaps are needed. For two paired entries `x <= y`, the cheapest resolution is `min(x, 2g)` as argued above. Among all pairings, pairing the smallest with the largest leaves the smallest possible values as pair minima - uncrossing any other pairing cannot increase the sum of minima - so those minima are precisely the first half of the sorted list. Each pair then independently chooses the cheaper of a direct swap and two hops through `g`, which is exactly the formula.

## Complexity

- **Time:** `O(n log n)` - counting is linear, sorting the compressed list is at most `O(n log n)`.
- **Space:** `O(n)` for the counter and the list.

## Edge cases

- Baskets already equal: the list is empty, answer `0`.
- Any odd net difference: `-1` (a value's total count across both baskets is odd).
- Only one distinct value: differences are even and the answer uses that value or `2g`.
- The global minimum can serve as intermediary even when it is already balanced.
- Large costs: `2g` may exceed `x`, so the `min` matters; sums need 64-bit.
- Duplicate fruits: counts, not identities, decide everything.
