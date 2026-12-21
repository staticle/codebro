Both the array and the query list can have $10^5$ entries. Checking each queried subarray pair by pair is `O(n q)` - about $10^{10}$ comparisons in the worst case - so the queries must be answered in constant time after one linear preprocessing pass.

## The key observation

A subarray `nums[f..t]` is special exactly when no adjacent pair inside it has equal parity. Define `d[i]` as the left endpoint of the maximal special segment ending at `i`: `nums[d[i]..i]` is special, and `d[i]` cannot be decreased (either `d[i] == 0`, or `nums[d[i]-1]` and `nums[d[i]]` share parity). Then the queried subarray is special iff `d[t] <= f`: the whole segment from `f` to `t` lies inside the maximal run ending at `t`.

## Approach

Initialize `d[i] = i` for every index. For `i` from `1` to `n-1`, if `nums[i]` and `nums[i-1]` have different parity the run continues, so `d[i] = d[i-1]`; otherwise the pair `(i-1, i)` breaks it and the new run starts at `i`, leaving `d[i] = i`. Each query `[f, t]` is then answered with `d[t] <= f`.

```text
d[i] = i for all i
for i in 1..n-1:
    if nums[i] % 2 != nums[i-1] % 2:
        d[i] = d[i-1]
answer = [d[t] <= f for each query [f, t]]
```

The invariant is that after processing index `i`, `d[i]` is the smallest index such that `nums[d[i]..i]` is special. It holds at `i = 0`. When parities differ, any special segment ending at `i` extends one ending at `i-1`, so the left endpoint is unchanged. When they match, no special segment ending at `i` can include `i-1`, so the endpoint is exactly `i`. For a query, if `d[t] <= f` then `nums[f..t]` is a subarray of a special segment and is special. If `d[t] > f`, then the pair at the boundary `d[t]-1, d[t]` is a same-parity pair lying inside `[f, t]` (since `f <= d[t]-1`), so the query is not special.

## Complexity

- **Time:** `O(n + q)` - one pass over the array and one comparison per query.
- **Space:** `O(n)` for `d` (plus the output array).

## Edge cases

- `f == t`: a single element is always special, and `d[t] <= t` holds.
- A query spanning a parity violation returns `false`.
- Fully alternating array: every `d[i] == 0`, so all queries are `true`.
- All elements the same parity: `d[i] == i` for every `i`, so only single-element queries are `true`.
- Repeated or unsorted queries need no special handling because each is answered independently from the same table.
- `1 <= nums[i]`, so no sign or zero-parity subtleties arise.
