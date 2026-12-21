A special substring is a run of one repeated character. Find the longest one occurring at least three times (overlapping occurrences count, and occurrences may come from different runs of the same character), or `-1`. With `n <= 50` a brute-force map of all substrings passes, but the structure gives a cleaner monotone check.

## The key observation

Special substrings of length `x` are exactly `c^x` for some letter `c`. Inside a maximal run of `c` of length `L`, the number of occurrences (counted by starting position) of `c^x` is `L - x + 1`, and occurrences never cross a run boundary, so summing over runs of `c` counts them all. Feasibility is also monotone: if `c^x` occurs three times, the same starting positions give three occurrences of `c^(x-1)`. So binary search on `x`.

## Approach

Write `check(x)` to scan the string run by run, adding `max(0, L - x + 1)` to a counter for the run's character, succeeding once any counter reaches 3. Binary search for the largest `x` in `[0, n]` with `check(x)` true, and return `-1` when that is 0, meaning no positive length worked.

```text
check(x):
    cnt = 26 zeros
    i = 0
    while i < n:
        j = i + 1
        while j < n and s[j] == s[i]:
            j += 1
        cnt[s[i]] += max(0, (j - i) - x + 1)
        i = j
    return max(cnt) >= 3

l = 0
r = n
while l < r:
    mid = (l + r + 1) // 2
    if check(mid):
        l = mid
    else:
        r = mid - 1
return -1 if l == 0 else l
```

`check(x)` counts exactly the occurrences of every `c^x`: each occurrence lies in exactly one run and contributes one starting position, so the check is true iff some `c^x` occurs at least three times. Monotonicity means the predicate is true on `[0, best]` and false above, so the binary search returns the best length. `l == 0` means no positive length was feasible, hence `-1`.

## Complexity

- **Time:** `O(n log n)` - `O(log n)` checks, each `O(n)`.
- **Space:** `O(1)` - 26 counters.

## Edge cases

- All characters distinct: `-1`.
- `"aaaa"`: 2 - `"aa"` occurs three times while `"aaa"` occurs twice.
- `"aaa"`: 1.
- `"abcaba"`: 1, since `"a"` occurs three times but nothing longer does.
- Different runs of the same character add up; runs of different characters never combine.
- Overlapping occurrences count, which is exactly `L - x + 1`.
