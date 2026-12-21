An attendance record is a string over `A` (absent), `L` (late) and `P` (present), and a student is eligible for the award when there are strictly fewer than 2 absences in total and never 3 or more consecutive lates. Given one record of length up to 1000, return whether it qualifies. The naive traps are counting all lates instead of the longest consecutive run - `LLPLL` has four lates but is eligible - and testing `A > 2` instead of `A >= 2`, since two absences already disqualify.

## Approach

There are two equivalent implementations. The concise one uses built-ins: count the absences and search for the substring `LLL`.

```text
return s.count('A') < 2 and 'LLL' not in s
```

The single-pass version avoids relying on library semantics and is just as short: track `absences` and the current late streak `run`. On `A`, increment `absences` and reset `run`; on `L`, increment `run` and fail if it reaches 3; on `P`, reset `run`. Return true only if the whole string was consumed with `absences < 2`.

```text
absences = 0
run = 0
for ch in s:
    if ch == 'A':
        absences += 1
        run = 0
    else if ch == 'L':
        run += 1
        if run == 3: return false
    else:
        run = 0
return absences < 2
```

Both tests express the two criteria exactly. A record has 3 consecutive lates if and only if `LLL` occurs as a contiguous substring, and the two conditions are independent, so the conjunction is the eligibility test. In the scan version, `run` is always the length of the late run ending at the current position, so hitting 3 is precisely the disqualifying event, and `absences` is the exact total at the end.

## Complexity

- **Time:** `O(n)` - the string is scanned once (the built-in variant also scans twice, still linear).
- **Space:** `O(1)` - only two counters.

## Edge cases

- A string of only `P`: eligible.
- `"AA"`: two absences, not eligible.
- `"LLL"` at the start, middle or end: not eligible.
- `"LL"`: only two consecutive lates, eligible.
- Exactly one `A` with no triple `L`: eligible.
- Length 1: `"A"` and `"L"` are eligible, and the scan never reaches a third late.
