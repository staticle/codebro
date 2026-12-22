Both areas report one temperature per day, and a trend is the comparison between consecutive days: rising, flat or falling. The task asks for the longest stretch of days on which the two areas agree on that trend. Comparing temperatures directly is the naive trap - only the signs of `temperature[i+1] - temperature[i]` matter, and two different temperatures easily share a sign. The subtler trap is zero: a flat day in one area and a rise in the other has product `0`, so a check like `x * y >= 0` would wrongly accept it.

## Approach

- Walk adjacent pairs of both arrays together.
- Compute `x = a2 - a1` and `y = b2 - b1`.
- The trends match when both are `0`, or when both are nonzero with the same sign, i.e. `x * y > 0`.
- Extend the current run `f` on a match and update the answer; reset `f = 0` otherwise.

```text
ans = f = 0
for (a1, b1), (a2, b2) in adjacent pairs:
    x = a2 - a1
    y = b2 - b1
    if (x == 0 and y == 0) or x * y > 0:
        f += 1
        ans = max(ans, f)
    else:
        f = 0
return ans
```

The trend of a pair is `sign(a2 - a1)`. Two signs are equal exactly when both are zero, or both are nonzero and share a sign - and that second case is equivalent to a positive product. So the match test is exact. `f` is the length of the matching run ending at the current pair, and every run is examined as it ends, so `ans` is the longest one. A run of `k` matching trends spans `k + 1` days, matching the statement's `i ~ i+n` count.

## Complexity

- **Time:** `O(n)` - one pass over the days.
- **Space:** `O(1)` - only the run counters.

## Edge cases

- Both arrays constant: every trend is flat, answer `n - 1`.
- One area flat, the other not: the run breaks, since flat is neither rising nor falling.
- Rising in one area and falling in the other: the product is negative, run breaks.
- Alternating trends: each match is a run of length `1`.
- Only two days: the answer is `0` or `1`.
- Negative temperatures are fine; only differences are used.
