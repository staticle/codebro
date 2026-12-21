Given `"HH:MM"`, find the closest later time that can be written using only digits already present, each reusable any number of times, wrapping to the next day if needed. The whole search space is tiny - at most $4^4 = 256$ four-digit strings - so enumeration wins. The naive trap is stepping minute by minute and testing digits: it works, but it hides the wrap-around case, where the next time is numerically smaller (`"23:59"` to `"22:22"`), and the "strictly later" case, where the input itself is a valid candidate and must not be returned as the same day's answer.

## Approach

- Collect the distinct digits, ignoring the colon.
- Convert the input to `t`, minutes since midnight.
- Enumerate every four-digit string over that digit set (repetition allowed), validate it as a time, and convert it to minutes `p`.
- Keep the candidate minimizing `p - t` among those with `p > t`.
- If none exists, return the smallest digit repeated in both fields.

```text
digits = distinct characters of time except ':'
t = 60 * HH + MM
best = infinity; ans = none
for each 4-digit string hhmm over digits:      # at most 4^4, reached by DFS
    if hhmm is a valid time:
        p = 60 * hh + mm
        if t < p < t + best:
            best = p - t
            ans = hhmm
if ans is none:
    d = min(digits)
    ans = d d ':' d d
return ans as HH:MM
```

Every valid time is exactly four digits, and any four-digit string over the allowed digits is visited, so the enumeration is complete. Times earlier than the input are skipped on purpose: they only matter as next-day occurrences, which are at least 24 hours away, so they can only win when nothing later today exists - exactly the fallback branch. The fallback is always a legal time because the hour tens digit of the input is 0, 1 or 2, so the minimum digit is at most 2; it is also the smallest time expressible with the digits, hence the earliest next-day candidate.

## Complexity

- **Time:** `O(4^4)` candidates, each validated in constant time - `O(1)` for this fixed format, `O(d^4)` for `d` distinct digits.
- **Space:** `O(4)` recursion depth for the DFS over digits.

## Edge cases

- `"23:59"` wraps: `"22:22"`.
- `"19:34"` gives `"19:39"` (five minutes later; `19:33` would be almost a day later).
- `"11:11"` gives `"11:11"`, understood as the next day.
- `"00:00"` gives `"00:00"`, also next day.
- Repeated digits collapse in the set but are still reusable.
- Hours and minutes keep two digits, so leading zeros survive.
