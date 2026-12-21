We have `n` houses on a number line and `m` offers `[start, end, gold]`: a buyer pays `gold` for every house in the closed range `[start, end]`. A house can be sold once, so two chosen offers must not share a house - their ranges have to be disjoint, though touching is fine (`[0,0]` and `[1,3]` do not overlap). Maximize the total gold. With `10^5` offers, trying subsets is hopeless, and sorting offers by gold and taking greedily fails: one 10-gold offer can block two 6-gold ones. The house count `n` never actually matters - everything is decided among the offers.

## The key observation

Chosen offers form a set of non-overlapping intervals, which is weighted interval scheduling. Sort the offers by `end`. For any offer, the offers compatible with it are exactly a prefix of that sorted list: those whose `end` is smaller than its `start`, found with `lower_bound` on the array of ends.

## Approach

- Sort `offers` by `end`; let `g[i]` be the end of the `i`-th offer (0-based).
- `f[i]` is the best gold obtainable from the first `i` sorted offers, with `f[0] = 0`.
- For the `i`-th offer (1-based), binary search `j = lower_bound(g, start)` - the number of offers ending before it starts.
- Skip it with `f[i-1]`, or take it for `f[j] + gold`; keep the larger.
- Return `f[m]`.

```text
sort offers by end
g = [end for (start, end, gold) in offers]
f = [0] * (m + 1)
for i in 1..m:
    (s, e, v) = offers[i - 1]
    j = lower_bound(g, s)
    f[i] = max(f[i - 1], f[j] + v)
return f[m]
```

By induction `f[i]` is optimal for the first `i` offers. An optimal selection either omits offer `i` - its gold is at most `f[i-1]` - or includes it, in which case every other selected offer ends before `s`, hence lies among the first `j` offers, and its gold is at most `f[j] + v`. Conversely both candidates are realizable: the first is a selection of the first `i-1`, and the second is a selection of the first `j` joined with offer `i`, whose range starts after every chosen end. So the recurrence covers the optimum in both cases and never exceeds it.

## Complexity

- **Time:** `O(m log m)` - one sort plus `m` binary searches.
- **Space:** `O(m)` for the ends array and the DP table.

## Edge cases

- Touching offers `[0,0]` and `[1,3]` are compatible: the search requires `end < start`, and `0 < 1`.
- Identical offers: only the best copy can be chosen, since they overlap completely.
- A single offer: the answer is its gold.
- All offers overlapping one house: only one can be taken.
- Offers whose ranges leave houses unsold are fine; unsold houses earn nothing.
- The DP values fit in 32 bits (`10^5` offers times at most `10^3` gold), but the reference uses 64-bit accumulators in some languages out of caution.
- `n` is unused beyond validating the offer bounds.
