Choose a subset of items with at most `numWanted` items in total and at most `useLimit` items sharing any label, maximizing the sum of values. With $n$ up to $2 \cdot 10^4$, a DP over items and per-label counts is hopeless. Two greedy mistakes are common: take the `numWanted` largest values while ignoring label caps (one label may get overused), or keep the top `useLimit` of each label and forget to compare values across labels. The only interaction between items is the per-label quota, and quotas do not make a larger value less attractive, so a single sorted pass is enough.

## The key observation

Sorting all items by value descending and taking an item whenever its label still has room is optimal. An item's only cost is one slot of its label quota and one of the `numWanted` slots; both are identical regardless of which item fills them, so filling them with the largest available value can never hurt.

## Approach

1. Zip `values` and `labels` into pairs and sort the pairs by value descending.
2. Keep a count per label, plus totals `taken` and `sum`.
3. Walk the sorted pairs: if `count[label] < useLimit`, take the item - increment the label count and `taken`, add the value - and stop once `taken == numWanted`.
4. Return `sum`.

```text
pairs = sorted(zip(values, labels), by value descending)
count = {}
taken = 0
ans = 0
for (v, l) in pairs:
    if count[l] < useLimit:
        count[l] += 1
        taken += 1
        ans += v
        if taken == numWanted: break
return ans
```

The invariant is that after processing a prefix, some optimal solution extends the greedy choices made so far. When the greedy takes $(v, l)$, any optimal extension either already contains it or can replace its cheapest item with it: the value does not decrease (`v` is the largest remaining), the total stays within `numWanted`, and label `l` has fewer than `useLimit` items among the greedy choices, so the swap is feasible. When the greedy skips an item, either `numWanted` is reached or label `l` already has `useLimit` chosen items, all with value at least `v`, so no feasible extension of the greedy choices can include it. Induction over the sorted list proves optimality.

## Complexity

- **Time:** $O(n \log n)$ for sorting, $O(n)$ for the scan.
- **Space:** $O(n)$ for the pairs and $O(L)$ for the label counts ($L$ distinct labels).

## Edge cases

- `numWanted` larger than `n`: every feasible item is taken.
- `useLimit >= n`: the caps never bind, so it is the sum of the `numWanted` largest values.
- Tied values: any order among equals is fine.
- Zero values: taking them never changes the sum, but the caps are still respected.
- All items share one label: at most `useLimit` of them are taken.
