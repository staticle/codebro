A microwave accepts at most four pushed digits, pads them on the left to length four, reads the first two as minutes and the last two as seconds, and cooks for their sum. Given the finger's starting digit, a per-move cost and a per-push cost, we must produce exactly `targetSeconds` (at most 6039, i.e. 99:99) as cheaply as possible. The naive trap is to search all digit strings of length up to four - only 10^4 of them, but each still has to be decoded, and the search hides the real structure: the clock reading for a given total is not unique.

## The key observation

Write `m = targetSeconds // 60` and `s = targetSeconds % 60`. Because the panel accepts any seconds field in `[0, 99]`, the same total can also be entered as `m - 1` minutes and `s + 60` seconds. These are the only two readings: one minute further down would need `s + 120 > 99`. So instead of searching, evaluate the cost of at most two readings.

## Approach

- Helper `f(m, s)` returns infinity unless `0 <= m < 100` and `0 <= s < 100`; the panel cannot show anything else.
- Turn the reading into four digits `m // 10, m % 10, s // 10, s % 10`, then drop leading zeros - the microwave normalizes anyway, and pushing an unnecessary leading zero only adds cost.
- Starting with the finger on `startAt`, walk the remaining digits: add `pushCost` for each digit, plus `moveCost` whenever the digit differs from where the finger was.
- Return `min(f(m, s), f(m - 1, s + 60))`.

```text
f(m, s):
    if m not in [0, 100) or s not in [0, 100): return infinity
    digits = [m // 10, m % 10, s // 10, s % 10]
    i = first index with digits[i] != 0
    cost = 0, finger = startAt
    for d in digits[i:]:
        if d != finger: cost += moveCost
        cost += pushCost
        finger = d
    return cost

m, s = targetSeconds // 60, targetSeconds % 60
return min(f(m, s), f(m - 1, s + 60))
```

Any setting decodes to a reading `(m, s)` with both fields in `[0, 99]` and `m * 60 + s = targetSeconds`, and the two candidates are exactly all such readings, so no valid setting is missed. For a fixed reading the cheapest entry is its digits without leading zeros: leading zeros change nothing in the interpretation and each costs a positive push. The walk charges exactly the pushes and exactly the moves between consecutive distinct digits, which is the least movement for that digit sequence. Taking the smaller of the two exact costs is therefore optimal.

## Complexity

- **Time:** `O(1)` - at most two readings of at most four digits.
- **Space:** `O(1)`.

## Edge cases

- `targetSeconds < 60`: `m = 0`, so the `m - 1` reading is negative and rejected; only one candidate remains.
- `targetSeconds % 60 >= 40`: the `m - 1` reading would have `s + 60 > 99` and is rejected.
- A multiple of 60: both readings can be valid, e.g. 600 is 10:00 or 9:60.
- `startAt` equals the first pushed digit: that push has no move cost.
- One significant digit, e.g. 8 seconds: `0008` collapses to `8`.
- `targetSeconds = 6039` (99:99): the first reading is already at the panel's limit.
