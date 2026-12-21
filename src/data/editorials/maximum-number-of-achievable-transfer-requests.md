At most twenty buildings, at most sixteen transfer requests, and every building is full. A subset of the requests is achievable exactly when the transfers balance at every building: for each building, the number of employees leaving equals the number arriving, so its net change is zero. Return the size of the largest achievable subset. The naive traps are greedy pairing of opposite requests or modeling this as a flow with capacities; but the request count is tiny, so the whole space of subsets can be enumerated.

## Approach

- Represent each subset of requests by a bitmask from `0` to `2^m - 1`, where `m = requests.length`.
- For a mask, build a counter array `cnt` of length `n` and apply every selected request: `cnt[from] -= 1`, `cnt[to] += 1`.
- The mask is achievable precisely when every entry of `cnt` is zero.
- Track the largest number of selected requests (`popcount(mask)`) among achievable masks and return it.

```text
best = 0
for mask in 0 .. (1 << m) - 1:
    cnt = [0] * n
    for i in 0 .. m - 1:
        if mask >> i & 1:
            cnt[requests[i][0]] -= 1
            cnt[requests[i][1]] += 1
    if all cnt[v] == 0 and popcount(mask) > best:
        best = popcount(mask)
return best
```

For a selected subset, `cnt[v]` is exactly the net number of employees moving into building `v` (arrivals minus departures). A subset is achievable if and only if that net change is zero for every building, because every building is full: it can only absorb as many arrivals as it has departures. The enumeration visits every subset exactly once, so the maximum popcount over masks passing the check is the maximum achievable number of requests. A request `[i, i]` decrements and increments the same counter, so it never disturbs the balance and is always counted when selected.

## Complexity

- **Time:** `O(2^m * (m + n))` - each of the `2^m` masks applies at most `m` requests and scans `n` counters. With `m <= 16` and `n <= 20` this is at most a few million elementary steps.
- **Space:** `O(n)` for the counter array, aside from the input.

## Edge cases

- The empty subset is always achievable, so the answer is at least 0.
- Self-transfers `[i, i]` are balanced on their own.
- Duplicate requests are separate entries and can all be selected together.
- `n = 1`: every request is a self-transfer, so all of them are achievable.
- Requests that only form cycles when combined (e.g. `0 -> 1`, `1 -> 0`) need joint enumeration, which the mask loop handles.
