Given at most seven tiles with letters, count all non-empty sequences that can be spelled using each tile at most once - order matters, but identical letters are indistinguishable. The naive approach generates every permutation of every subset by tile index and deduplicates in a set; it is correct but explores many orderings that spell the same string, since two identical tiles simply swap into the same sequence. The reference avoids the duplicates at the source by branching on letter multiplicities instead of tile positions.

## Approach

Count the occurrences of each letter, then run a DFS over the remaining counts:

1. `dfs(cnt)` loops over the 26 letters.
2. For every letter with a positive count: that letter can be the next character, so add `1` for the sequence ending here, decrement its count, add `dfs(cnt)` for every sequence that extends it, then restore the count.
3. Sum over all letters and return.

```text
dfs(cnt):
    ans = 0
    for each letter with cnt[letter] > 0:
        ans += 1
        cnt[letter] -= 1
        ans += dfs(cnt)
        cnt[letter] += 1
    return ans

return dfs(counts of tiles)
```

Every non-empty sequence has a unique first letter and a unique remainder, so the sequences are partitioned by first letter. For a chosen letter there is one one-letter sequence plus one extension for each sequence formable from the remaining multiset - exactly what the recursive term counts. Because the loop iterates over distinct letters rather than over tiles, two identical tiles never create two branches that spell the same string; the multiplicity is consumed by the decrement. Induction on the number of remaining tiles gives that `dfs` returns the exact number of non-empty sequences: the base case (no tiles) returns 0, and the step is the partition above.

## Complexity

- **Time:** proportional to the number of nodes in the search tree, which is exactly the number of distinct sequences, times the 26-letter loop: `O(26 * S)`. With seven tiles `S <= 13699` (the sum of `P(7, k)` for `k = 1..7`), so the bound is small.
- **Space:** `O(n + 26)` - the count array plus recursion depth at most `n`.

## Edge cases

- One tile: returns `1`.
- All tiles identical, e.g. `"AAA"`: returns `3` (`"A"`, `"AA"`, `"AAA"`).
- Repeated letters mixed with others, e.g. `"AAB"`: returns `8`.
- All seven distinct: the largest case, 13699.
