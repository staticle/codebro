`s1` and `s2` have equal length, and a mismatched segment is a maximal run of positions where the characters differ. Each segment must be reported as the two corresponding substrings, in left-to-right order. The length is at most 100, but the naive trap is to collect starts and ends with flags and end up emitting overlapping or non-maximal pieces; a single left-to-right run scan avoids that entirely and stays linear no matter how many segments there are.

## Approach

Walk an index `i`. If the characters match, advance. Otherwise set `j = i + 1` and extend while `j < n` and the characters still differ; then `[i, j)` is exactly one maximal mismatched run, so append `s1[i:j]` and `s2[i:j]` and continue from `j`.

```text
ans = []; i = 0; n = len(s1)
while i < n:
    if s1[i] == s2[i]: i += 1; continue
    j = i + 1
    while j < n and s1[j] != s2[j]: j += 1
    ans.append([s1[i:j], s2[i:j]])
    i = j
return ans
```

Every mismatching position is visited exactly once and belongs to the run produced when the scan first reaches it. A run is maximal on the left because it starts either at 0 or right after an equal position, and on the right because it stops only at an equal position or at the end. Appending as the scan advances gives increasing starting indices. The substrings are cut at the same boundaries in both strings, so they correspond index by index.

## Complexity

- **Time:** `O(n)` - each index is compared once as the scan advances; the inner loop only moves `j` forward.
- **Space:** `O(1)` auxiliary besides the output.

## Edge cases

- Identical strings: `[]`.
- All positions differ: one segment containing both whole strings.
- A single differing character: one segment of length one.
- Alternating equal and unequal positions: many one-character segments.
- Length one: either one segment or none.
