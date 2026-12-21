An index `i` is beautiful when `a` starts at `i` and some occurrence `j` of `b` satisfies `|j - i| <= k`. Here `s` can have `5 * 10^5` characters and `a`, `b` can each have `5 * 10^5`, so the patterns are no longer short: checking every position with a direct substring comparison is `O(|s| * |a|)` in the worst case (a run of `"aaaa..."` against `"aaab"`), roughly `2.5 * 10^11` character comparisons. Even relying on a library search per pattern is fine, but the matching step must be linear - that is the whole point of this version.

## The key observation

Both occurrence lists are sorted, so for each match `i` of `a` we only need to know whether some match `j` of `b` lies in `[i - k, i + k]`. That is a range-existence query on a sorted list: a binary search for the first `j >= i - k` answers it in `O(log |occB|)`, and because `i` only grows, a single forward-moving pointer answers all queries in `O(|occA| + |occB|)`. The matching itself is done with KMP, which is linear no matter how repetitive the text is.

## Approach

- Compute the prefix function of `a` and of `b`.
- Run KMP for `a` over `s` and for `b` over `s`, recording every start index; after each hit, continue from `prefix[j - 1]` so overlapping occurrences are not lost.
- For each `i` in the matches of `a`, binary search the matches of `b` for the first index `>= i - k` (lower bound) and accept `i` if that match is `<= i + k`.
- Alternatively, keep one pointer `j` and advance it while the next `b` match is strictly closer to `i`; accept when `|b[j] - i| <= k`. Both variants produce the same sorted list.

```text
occA = kmp_occurrences(a, s)
occB = kmp_occurrences(b, s)
res = []
for i in occA:
    p = lower_bound(occB, i - k)
    if p < len(occB) and occB[p] <= i + k:
        res.append(i)
return res
```

KMP is correct because the prefix function stores, for every prefix, the length of its longest proper border: on a mismatch the search skips to the longest border instead of restarting, and no occurrence can start inside the skipped region without being a border of the matched prefix. For the query step, the invariant is that `occB[p]` is the smallest `b` match `>= i - k`; if it exceeds `i + k` then every later match is even farther right and every earlier one is below the window, so the decision is exact. Visiting `occA` in increasing order keeps the result sorted.

## Complexity

- **Time:** `O(|s| + |a| + |b| + |occA| log |occB|)` with binary search, or `O(|s| + |a| + |b| + |occA| + |occB|)` with the two-pointer sweep.
- **Space:** `O(|a| + |b| + |occA| + |occB|)`.

## Edge cases

- `a == b`: every match is beautiful with distance `0`.
- `b` has no matches: nothing is appended.
- Overlapping occurrences, e.g. `b = "aa"` in `"aaaa"`: KMP reports all of them.
- Patterns longer than `s`: no matches, empty output.
- A match `i` near the string ends: the window is clipped naturally by the comparisons, no bounds fix is needed.
- `k` at least `|s|`: every `a` match is beautiful.
