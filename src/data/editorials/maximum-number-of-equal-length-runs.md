A run of a string is a maximal block of equal letters - `"hello"` has runs `"h"`, `"e"`, `"ll"`, `"o"`. You may select any runs that share the same length and want the maximum number of selected runs, with `|s| <= 10^5`. The trap is assuming the selected runs must be adjacent or made of the same letter: selection depends only on length, so in `"hello"` the three length-1 runs (`"h"`, `"e"`, `"o"`) all count, giving `3`.

## Approach

The reference splits `s` into its runs, counts how many runs have each length in a map, and returns the largest count. The TS version scans linearly, extending each run while the next character equals the current one.

```text
cnt = empty map from length to count
i = 0
while i < len(s):
    j = i + 1
    while j < len(s) and s[j] == s[i]: j += 1
    cnt[j - i] += 1
    i = j
return max(cnt.values())
```

Any valid selection is a set of runs with one common length `L`, so its size is at most `cnt[L]`; conversely, all runs of length `L` together form a valid selection of size `cnt[L]`. The run decomposition is unique - maximality fixes every boundary - so each position contributes to exactly one length bucket and the counts are exact. The answer is therefore `max` over lengths of `cnt[L]`, which is precisely what the code returns.

## Complexity

- **Time:** `O(n)` - every character is inspected once by the run scan.
- **Space:** `O(n)` worst case for the map, though the number of distinct run lengths is at most the number of runs.

## Edge cases

- Single character: one run of length 1, answer `1`.
- All distinct characters, e.g. `"abc"`: three runs of length 1, answer `3`.
- Alternating string `"abab"`: four runs of length 1, answer `4`.
- `"aaabaaa"`: lengths `3, 1, 3`; the best is `2`, and the lone length-1 run cannot be paired.
- One run covering the whole string, e.g. `"aaaa"`: answer `1`.
- Equal-length runs need not be adjacent or of the same letter - `"xyx"` has three runs of length 1.