`time` is a five-character `"hh:mm"` pattern where `?` stands for any digit, and we need the number of valid times (00:00 through 23:59) it can represent. The trap is case analysis on the wildcards: the hour tens digit depends on whether the hour ones digit is `?` and above 3, the minute tens depends on the minute ones, and so on - easy to get wrong and hard to read. The search space is only 24 * 60 = 1440 times, so brute force is both simpler and safer.

## Approach

- Enumerate every hour `h` in `0..23` and minute `m` in `0..59`.
- Format each pair as `"%02d:%02d"`, producing exactly the same five-position layout as the pattern.
- Count the pair if, at every position, the formatted time equals `time` or `time` has `?` there.
- Return the count.

```text
ans = 0
for h in 0 .. 23:
    for m in 0 .. 59:
        s = format "%02d:%02d" with h, m
        if for every i in 0 .. 4: s[i] == time[i] or time[i] == '?':
            ans += 1
return ans
```

Every valid clock time corresponds to exactly one `(h, m)` pair in the enumeration, so nothing is missed or counted twice. The match test accepts a pair exactly when the formatted digits agree with all fixed digits of the pattern; each remaining `?` can then be filled with the corresponding digit of `s`, producing that time. Conversely, any replacement that yields a valid time is some `(h, m)` whose digits match the pattern, so it is counted. The count therefore equals the number of valid replacements.

## Complexity

- **Time:** `O(1)` - 1440 iterations of a five-character check.
- **Space:** `O(1)` - only constant-size temporaries.

## Edge cases

- `"??:??"`: every time is possible, `1440`.
- `"?5:00"`: `05:00` and `15:00` only, `2` - `25:00` is invalid.
- `"0?:0?"`: both wildcards are unrestricted, `10 * 10 = 100`.
- `"2?:00"`: hours `20` through `23`, `4`.
- `"?4:00"`: hours `04` and `14`, `2`.
- No `?` at all: exactly `1`, the given valid time.
- `"??:59"`: hours are free but the minute tens is at most 5, handled by the formatted comparison.
