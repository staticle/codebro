Elements start inactive and are activated in a chosen order. Activating index `i` requires the number of currently active elements to be strictly less than `limit[i]`, and it adds `value[i]` to the total. After each activation, if the active count becomes `x`, every element `j` with `limit[j] <= x` becomes permanently inactive, even if already active. Maximize the total value, with `n` up to $10^5$. Greedy by raw value or by raw limit without regard to the deactivation cascade is the trap.

## The key observation

The deactivation cascade is threshold-based: once the active count reaches `x`, nothing with `limit <= x` can ever contribute again. So the elements whose limit is exactly `L` can only yield value while the count stays below `L`, which caps their harvest at the `L` largest values in their group - and groups with different limits harvest independently, because a group-`L` activation only ever needs the count below `L`.

## Approach

- Bucket the values by their limit: `g[L]` is the list of `value[i]` for all `i` with `limit[i] == L`.
- For each non-empty group, sort its values ascending and add the sum of the last `lim` entries - the top `lim` values of that group.
- Return the accumulated sum.

```text
g = map limit -> list of values
ans = 0
for lim, vs in g:
    sort vs ascending
    ans += sum(vs[-lim:])   # top lim values; whole list if the group is smaller
return ans
```

The cap gives the upper bound: an element of group `L` contributes only if it is activated while fewer than `L` elements are active, and once the count reaches `L` the cascade permanently clears every element with limit at most `L`, so at most `L` elements of group `L` can ever be harvested, and the best choice is its `L` largest values. The construction matches the bound: activating each group's chosen top-`L` values while processing limits in increasing order keeps every activation below its group's threshold, since elements of smaller limits have already been cleared or counted by the time the count approaches `L`. Summing the per-group maxima is therefore both achievable and optimal, which is exactly the reference's grouping plus `sum(vs[-lim:])`. Slices handle groups smaller than their limit by taking everything.

## Complexity

- **Time:** $O(n \log n)$ - sorting each group; the total sorted size is `n`.
- **Space:** $O(n)$ for the buckets.

## Edge cases

- A group with fewer than `lim` elements: `vs[-lim:]` returns the whole list.
- All limits equal to `1`: one group, answer is the single maximum value, as in `[4, 2, 6]` giving `6`.
- `limit[i] = n`: the whole group is harvestable.
- Duplicate values across groups are independent; no interaction to handle.
- Totals reach $10^{10}$ (`10^5` items of value `10^5`), so 64-bit accumulators are required.
