An index `i` is beautiful when `a` starts at `i` and at least one occurrence `j` of `b` satisfies `|j - i| <= k`. In this version `s` has up to `10^5` characters while `a` and `b` have at most 10 each. The naive trap is, for every match of `a`, to scan all matches of `b` - that is quadratic when both patterns are short and occur everywhere (think `a = b = "a"`).

## The key observation

The occurrence lists of `a` and `b` are already sorted, so for a fixed `i` the question is only whether some `j` lies in `[i - k, i + k]`. The distance `|b[j] - i|` decreases as `j` approaches `i` and then increases, so a pointer that walks forward while the next `b` match is closer finds the closest match - and if even that one is farther than `k`, no match works.

## Approach

- Build the KMP prefix function for `a` and for `b`.
- Scan `s` once per pattern, collecting the starting index of every match (on a full match, record and fall back to `prefix[j - 1]` so overlaps are found).
- Sweep the matches of `a` in order with a pointer `j` into the matches of `b`:
  - while `j` can advance and `|b[j+1] - i| < |b[j] - i|`, increment `j`;
  - if `|b[j] - i| <= k`, append `i`.
- The output is automatically sorted because `a` matches are visited left to right.

```text
occA = kmp_occurrences(a, s)
occB = kmp_occurrences(b, s)
res = []
j = 0
for i in occA:
    while j + 1 < len(occB) and abs(occB[j+1] - i) < abs(occB[j] - i):
        j += 1
    if j < len(occB) and abs(occB[j] - i) <= k:
        res.append(i)
return res
```

The invariant is that before handling `i`, `j` is a closest match of `b` to the previous index, and the closest match never moves backwards as `i` grows. Unimodality of the distance in `j` means the forward walk stops exactly at a global minimum; therefore if that minimum exceeds `k` every match is out of range, and otherwise the recorded one is a witness. KMP finds every occurrence because the fallback keeps the longest proper border after each match and mismatch, so no start position is skipped.

## Complexity

- **Time:** `O(|s| + |a| + |b|)` for the two scans plus `O(|occA| + |occB|)` for the sweep.
- **Space:** `O(|occA| + |occB|)` for the occurrence lists and `O(|a| + |b|)` for the prefix functions.

## Edge cases

- `a == b`: every match is beautiful with distance `0`.
- `b` never matches: the answer is empty.
- Overlapping matches of `b`: KMP's fallback still reports them.
- `a` longer than `s`: no matches, empty output.
- `k >= |s|`: every `a` match qualifies.
