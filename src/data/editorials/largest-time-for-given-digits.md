Using each of four digits exactly once, build the latest valid 24-hour time `HH:MM`, or return an empty string if none exists. The search space is tiny - 24 permutations of the digits - so the naive trap is not cost but bookkeeping: checking permutations for validity and formatting, or generating candidate times in the wrong order and forgetting that hours dominate minutes. The reference simply enumerates every time from `23:59` downwards and returns the first whose digit multiset matches.

## The key observation

The latest time is the lexicographically largest valid `HH:MM` in clock order: compare hours first, then minutes. Enumerating `h` from 23 down to 0 and, inside each, `m` from 59 down to 0 visits all 1440 times in exactly that order. A time is constructible iff the multiset of its four digits equals the multiset of the input - each digit must be used exactly once, so counts must match exactly.

## Approach

- Count the input digits into an array `cnt` of size 10.
- For `h` from 23 down to 0, and for `m` from 59 down to 0:
  - Build the digit counts of `h / 10`, `h % 10`, `m / 10`, `m % 10`.
  - If the two count arrays are equal, return `hh:mm` zero-padded.
- If no pair matched, return `""`.

```text
cnt = counts of arr
for h in 23..0:
    for m in 59..0:
        t = counts of h//10, h%10, m//10, m%10
        if cnt == t:
            return format("%02d:%02d", h, m)
return ""
```

The enumeration visits every possible time exactly once in strictly decreasing order, and the count comparison accepts exactly those times whose four digits are a permutation of the input. Hence the first accepted time is the largest valid one, and if none is accepted no valid time exists - a complete search found nothing. The bounds `00..23` and `00..59` are enforced by the loop ranges themselves, so no separate validity check is needed.

## Complexity

- **Time:** `O(1)` - at most `24 * 60` comparisons of ten-element arrays, with four digit updates each.
- **Space:** `O(1)` - two ten-element counters.

## Edge cases

- `[5,5,5,5]`: `55` is not a valid hour, so the loops exhaust and return `""`.
- `[0,0,0,0]`: `"00:00"`, the earliest and only time.
- `[1,1,1,1]`: `"11:11"` - repeats are handled by counts, not a set.
- `[1,2,3,4]`: `"23:41"`, the largest of the ten valid permutations.
- `[0,0,1,1]`: `"11:00"`, since hour 11 beats hour 10.
- Leading zeros are formatted explicitly, so `"01:23"` keeps its width.
