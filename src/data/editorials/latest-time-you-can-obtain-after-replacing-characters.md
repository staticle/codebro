We are given a 12-hour time string such as `"1?:?4"` where some digits are `"?"`, and we must fill every `"?"` with a digit so the result is a valid time between `00:00` and `11:59`, and is as late as possible. The length is fixed at 5 with `":"` at index 2, and the input guarantees at least one valid completion.

The naive trap is writing greedy rules per position: the hour rules interact (`"?3"` must be `03`, but `"?1"` can be `11`), and case analysis is easy to get subtly wrong. There are only `12 * 60 = 720` valid times, so the reference solution simply enumerates them.

## Approach

- Loop hours from `11` down to `0` and, inside, minutes from `59` down to `0`.
- Format the candidate as `HH:MM` with two digits each.
- Accept it if it matches `s` at every position where `s` is not `"?"` (the `":"` always matches).
- Return the first accepted candidate; descending order makes it the latest.

```text
for h from 11 down to 0:
    for m from 59 down to 0:
        t = two_digit(h) + ":" + two_digit(m)
        ok = true
        for i in 0 .. 4:
            if s[i] != "?" and s[i] != t[i]:
                ok = false
        if ok:
            return t
```

The enumeration visits every valid 12-hour time exactly once, in strictly descending order. A candidate is accepted exactly when it agrees with `s` at all fixed positions, which is exactly when it can be obtained by replacing the `"?"` characters. Hence the first accepted candidate is the largest obtainable time. The input guarantee ensures at least one candidate is accepted, so the loop always returns.

## Complexity

- **Time:** `O(12 * 60 * 5) = O(1)` - at most 720 candidates, each checked in constant time.
- **Space:** `O(1)`.

## Edge cases

- `"??:??"` returns `"11:59"`.
- `"1?:?4"` returns `"11:54"`.
- `"0?:5?"` returns `"09:59"` - the hour cannot exceed `09` because its second digit is `9`.
- `"?1:??"` returns `"11:59"` - the hour is `01` or `11`.
- A fully specified valid time such as `"00:00"` is returned unchanged after at most 720 checks.
- The minute loop is independent of the hour, since `"11"` allows every minute up to `59`.
