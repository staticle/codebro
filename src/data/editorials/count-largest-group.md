Group the integers `1..n` by digit sum and report how many groups attain the maximum size. For `n <= 10^4` the largest possible digit sum is 36 (from 9999), so there are at most 36 groups. The naive trap is to materialize every group as a list, then compute the maximum size and recount - correct but needlessly heavy - or to confuse "largest group" with the group having the largest digit sum. The key detail is that the answer counts groups tied at the maximum, not the maximum itself.

## Approach

Sweep the numbers once, maintaining the size of each group and the current maximum:

- `cnt[s]` is the number of values seen so far whose digit sum is `s`.
- `mx` is the largest bucket size seen so far, and `ans` the number of buckets equal to `mx`.
- For each `i` from 1 to `n`, compute its digit sum `s` by repeatedly taking `i % 10` and dividing by 10.
- Increment `cnt[s]`. If it now exceeds `mx`, a new maximum appeared: set `mx = cnt[s]` and `ans = 1`. If it equals `mx`, the bucket joined the leaders: increment `ans`. Otherwise nothing changes.

Both reference solutions use this incremental bookkeeping, with a plain array in C++ and a `Counter` in Python.

```text
cnt = zeros (indexed by digit sum)
mx = 0; ans = 0
for i in 1..n:
    s = digit sum of i
    cnt[s] += 1
    if cnt[s] > mx:
        mx = cnt[s]; ans = 1
    else if cnt[s] == mx:
        ans += 1
return ans
```

After processing each number, the invariant is: `mx` equals the maximum of all `cnt` values, and `ans` equals the number of buckets whose count is `mx`. Initially both hold vacuously. An update changes exactly one bucket. If its new size exceeds the old maximum, no other bucket can match it, so it is the unique leader and `ans = 1`. If it ties the old maximum, it is one more bucket at the top, so `ans` grows by one. If it is still below, neither `mx` nor the set of leaders changes. By induction the invariant holds at `i = n`, so `ans` is exactly the number of largest groups.

## Complexity

- **Time:** `O(n log n)` - each number's digit sum costs `O(log n)` digit operations; with `n <= 10^4` this is effectively linear.
- **Space:** `O(1)` - at most 37 counters are needed, independent of `n`.

## Edge cases

- `n = 1`: one group containing 1, returns 1.
- `n = 9`: nine groups of size 1, all tied, returns 9.
- `n = 10`: 10 joins the digit-sum-1 group, so group 1 has size 2 and is the unique largest, returns 1.
- Single-digit `n`: every number has its own digit sum, returns `n`.
- Ties are common for larger `n` (example 1 has four groups of size 2), which is why `ans` counts all buckets at the maximum rather than reporting the maximum.
