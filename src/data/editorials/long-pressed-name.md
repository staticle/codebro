`name` is what the friend meant to type; `typed` is what came out, where any character may have been long-pressed, i.e. repeated one or more extra times. Decide whether `typed` can be `name` with some long presses.

The naive trap is checking that `name` is a subsequence of `typed`. That accepts `name = "saeed"`, `typed = "ssaaedd"` - all letters appear in order - even though `e` appears once in `typed` but twice in `name`, which no long press can produce. Order is necessary but not sufficient; the lengths of the runs matter too.

## Approach

Walk both strings in groups of equal characters:

1. If `name[i] != typed[j]`, the next character is wrong: return false.
2. Measure the run of `name[i]` starting at `i`: it ends at `x`. Measure the run of `typed[j]` starting at `j`: it ends at `y`.
3. If the name's run is longer than the typed run (`x - i > y - j`), the character was under-pressed: return false.
4. Jump `i = x`, `j = y` and repeat.
5. Accept only if both strings are exhausted (`i == m` and `j == n`).

```text
i = 0; j = 0
while i < m and j < n:
    if name[i] != typed[j]: return false
    x = i
    while x < m and name[x] == name[i]: x += 1
    y = j
    while y < n and typed[y] == typed[j]: y += 1
    if x - i > y - j: return false
    i = x; j = y
return i == m and j == n
```

A long press only inserts extra copies of the character currently being typed, so `typed` is producible iff it has the same sequence of character groups as `name`, with each typed group at least as long as the corresponding name group. The loop compares group starts (step 1), rejects any group that got shorter (step 3), and consumes groups in lockstep (step 4). If it finishes, the group sequences matched with sufficient lengths and both strings ended together - exactly the producibility condition. If a check fails, no assignment of long presses can fix a wrong character or a missing copy, so returning false is correct.

## Complexity

- **Time:** $O(m+n)$ - each character is visited exactly once across the run scans.
- **Space:** $O(1)$ - four indices.

## Edge cases

- `typed` shorter than `name`: a pointer runs out first and the final check fails, e.g. `"alex"` vs `"ale"`.
- `"alex"` vs `"aaleex"`: true, `a` and `e` were pressed.
- `"saeed"` vs `"ssaaedd"`: false, `e` was under-pressed.
- `"a"` vs `"aaaaaaaa"`: true.
- `"aa"` vs `"a"`: false.
- Extra trailing character, `"alex"` vs `"alexy"`: fails at the mismatch.
- `"alex"` vs `"alexx"`: true, `x` was long-pressed at the end.
