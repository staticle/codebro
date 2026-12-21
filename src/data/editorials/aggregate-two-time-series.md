Two time series, each a list of `[timestamp, value]` pairs sorted by strictly increasing timestamp, must be merged: at any timestamp missing from a series, that series contributes its *next available* value (forward fill), and the output sums both series at every timestamp present in either. Timestamps run up to `10^9`, so the naive trap is enumerating the timeline or building a filled array/map over the timestamp range - the output only ever contains timestamps that appear in the inputs, which is at most `2 * 10^5` of them, and forward fill is exactly a two-pointer merge.

## Approach

1. Keep heads `i` and `j` into `series1` and `series2`.
2. While both are live: let `t = min(t1, t2)`. Emit `[t, v1 + v2]` using the current head values - the head of the series without a point at `t` is precisely its next available timestamp, so its head value *is* the forward-filled one.
3. Advance `i` and `j` together if `t1 == t2`, otherwise advance the side with the smaller timestamp.
4. When one series is exhausted, append the remaining rows of the other unchanged - the exhausted series has no next timestamp, so it contributes `0`.

```text
i = j = 0
ans = []
while i < m and j < n:
    t1, v1 = series1[i]
    t2, v2 = series2[j]
    if t1 == t2:
        ans.append([t1, v1 + v2])
        i += 1
        j += 1
    else if t1 < t2:
        ans.append([t1, v1 + v2])
        i += 1
    else:
        ans.append([t2, v1 + v2])
        j += 1
append remaining series1 rows
append remaining series2 rows
return ans
```

The invariant is that the two heads are always the earliest not-yet-emitted timestamps of their series, so `min(t1, t2)` is the next output timestamp. Because each series is sorted, a series whose head timestamp is strictly greater than `t` has no point at or before `t`, making its head value the forward-filled value at `t`; equality means both series have a real point and their values simply add. Emitting in head order makes the output timestamps strictly increasing and covers the union exactly once, and the tail loops are correct because a missing series contributes zero.

## Complexity

- **Time:** `O(m + n)` - each row is consumed once.
- **Space:** `O(1)` auxiliary, beyond the output.

## Edge cases

- Shared timestamps: emitted once with both values summed, both pointers advancing together.
- One series exhausted mid-merge: remaining rows pass through with the value `0` from the other side.
- A series whose timestamps all lie after the other's: the merge interleaves correctly, and the example `[[1, 5]]` with `[[1000000000, 2]]` shows the gap contributes nothing extra.
- Sums up to `2 * 10^9` exceed 32-bit range; use 64-bit integers (fine in Python, TypeScript numbers, and the reference languages).