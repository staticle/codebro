Given a digit string, decide whether it can be split into consecutive value-equal substrings - all characters identical within each piece - where exactly one piece has length 2 and every other piece has length 3. The trap is to simulate splits greedily: a value-equal piece can never cross a boundary between different characters, so the pieces are actually forced per maximal run, and only the run lengths matter.

## The key observation

Every maximal run of equal characters (length `L`) must be split on its own, because a piece cannot contain two different characters. A run can be written as `3a + 2b` with `b` in `{0, 1}` (the number of 2-pieces in it) exactly when `L % 3 != 1`:

- `L % 3 == 0`: all 3s, `b = 0`;
- `L % 3 == 2`: one 2 plus 3s, `b = 1`;
- `L % 3 == 1`: impossible, since `3a + 2b` mod 3 is `2b`, which is 0 or 2 for `b` in `{0, 1}`.

The whole string is decomposable iff every run is expressible and exactly one run uses `b = 1`.

## Approach

- Scan the string run by run with two pointers: `j` advances while `s[j] == s[i]`.
- `L = j - i`. If `L % 3 == 1`, return false immediately.
- If `L % 3 == 2`, increment `cnt2`; a second such run is fatal, so return false early.
- Advance `i = j` and continue.
- After the scan, return whether `cnt2 == 1` - exactly one 2-piece must exist, not zero.

```text
cnt2 = 0
i = 0
while i < n:
    j = i
    while j < n and s[j] == s[i]: j += 1
    L = j - i
    if L % 3 == 1: return false
    if L % 3 == 2:
        cnt2 += 1
        if cnt2 > 1: return false
    i = j
return cnt2 == 1
```

Any valid decomposition refines the maximal runs, so within each run the pieces are a mix of 2s and 3s summing to `L`; the global rule allows exactly one 2 overall, hence at most one per run. That forces `L` to be `3a` or `3a + 2`, and the scan rejects precisely `L % 3 == 1` while counting precisely the runs with `L % 3 == 2`. Requiring `cnt2 == 1` matches the global rule. Conversely, when the scan accepts, split each run into `b = L % 3 == 2` piece of length 2 and the rest into 3s - a valid decomposition. So the decision is exact.

## Complexity

- **Time:** `O(n)` - each character is examined once as `j` advances.
- **Space:** `O(1)` - a few counters.

## Edge cases

- Length 1 (`"1"`): a run of 1 returns false.
- `"22"`: one run of 2, `cnt2 == 1` - true.
- `"333"`: no 2-piece at all, `cnt2 == 0` - false.
- Two runs of length 2: the second triggers the early false.
- Run length 5: one 2 plus one 3 - fine.
- `"011100022233"`: the leading run `"0"` has length 1 - false.
- The string is non-empty by the constraints; an empty one would return false anyway.
