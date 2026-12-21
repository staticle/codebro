A binary watch has four hour LEDs (values 0-11) and six minute LEDs (0-59); given how many LEDs are lit, list every time they could encode. The naive trap is generating subsets of LEDs and filtering, which duplicates times and needs fiddly range checks. There are only `12 * 60 = 720` possible displays, so enumerate them and keep the ones whose bit counts add up.

## Approach

1. For every hour `h` in `0..11` and minute `m` in `0..59`:
2. Count the set bits of `h` and of `m`; if their sum equals `turnedOn`, the display is possible.
3. Format it as `h` with no leading zero, a colon, and `m` zero-padded to two digits.
4. Collect the results in any order.

```text
result = []
for h in 0 .. 11:
    for m in 0 .. 59:
        if popcount(h) + popcount(m) == turnedOn:
            result.append(h + ":" + two_digit(m))
return result
```

Every display is exactly a pair `(h, m)` with `h <= 11` and `m <= 59`, and the number of lit LEDs is `popcount(h) + popcount(m)` because the hour and minute LEDs are disjoint. The nested loops visit every pair once, so the filter keeps exactly the valid displays and nothing else - no duplicates can arise because each pair is unique. The formatting also matches the required output: hours unpadded, minutes always two digits.

## Complexity

- **Time:** `O(1)` - 720 candidates, each checked over at most ten bits.
- **Space:** `O(1)` besides the output list.

## Edge cases

- `turnedOn = 0`: only `"0:00"`.
- `turnedOn = 9` or `10`: empty, since hours max out at 3 lit bits (11) and minutes at 5 (59), so 8 is the largest possible total.
- Minutes below 10 must be padded: `"0:01"`, never `"0:1"`.
- Hours are never padded: `"1:00"`, never `"01:00"`.
- `12:00` does not exist; the hour range stops at 11, and hour 0 prints as `"0:xx"`.
- The result order is unspecified, so any enumeration order is acceptable.
