Every character that survives the deletions must be the same letter, and the result must stay non-empty, so the whole problem collapses to choosing one letter to keep. Deleting characters costs their `cost[i]`, with $n$ up to $10^5$ and costs up to $10^9$, so the total can reach $10^{14}$ and a 32-bit accumulator overflows.

## The key observation

If the surviving letter is $c$, every position holding a different letter must be deleted, and keeping any position of $c$ is free of extra cost - costs are at least 1, so deleting a kept-letter position would only hurt. The cost of keeping $c$ is therefore `total - g[c]`, where `g[c]` is the sum of costs of positions whose character is $c$. Minimizing that means keeping the letter whose cost group is heaviest.

## Approach

One pass with `zip` over the string and the cost array: accumulate the grand total and per-letter group sums in a hash map, then return the minimum of `total - g[c]` over the groups that exist.

```text
total = 0
g = map: letter -> sum of costs
for (c, v) in zip(s, cost):
    total += v
    g[c] += v
return min(total - g[c] for c in g)
```

The invariant is that after the pass, `g[c]` equals the exact deletion cost saved by keeping letter $c$, and `total - g[c]` equals the exact cost of the unique cheapest outcome that keeps $c$ (delete everything else). Every valid outcome keeps exactly one letter present in $s$ - the result must be non-empty, and at least one letter occurs - so the minimum over the existing group keys ranges over the entire solution space. No letter is ever partially kept: partial retention only adds deletions of positive cost. The answer is thus `total - max(g)`, computed as the min of the complements.

## Complexity

- **Time:** $O(n)$ for the single pass; the final minimum scans at most 26 groups.
- **Space:** $O(1)$ - at most 26 lowercase letters in the map.

## Edge cases

- All characters equal (e.g. `"zzzzz"`): one group holds everything, `total - g = 0`.
- Single character: keeping it costs 0, and the minimum is 0.
- A lone expensive position forms its own group: keeping that letter deletes everything else, and `total - g[c]` picks it whenever its group is the heaviest.
- Totals up to $10^5 \times 10^9 = 10^{14}$: use 64-bit integers for `total` and the group sums.
- Ties between letters: any of the minimal complements is returned; the value is identical.