Given three strings of length at most 100, find the shortest string containing all three as substrings, breaking ties lexicographically. This is the shortest common superstring for three strings. The naive traps are trying all interleavings, or a shortest-common-supersequence DP - subsequence is the wrong relation - and merging in the given order without exploring permutations, since `a`, `b`, `c` order changes the result.

## Approach

Define a pairwise merge `f(s, t)`:

- If `s` contains `t`, return `s` - it already contains both.
- If `t` contains `s`, return `t`.
- Otherwise find the longest `i <= min(len(s), len(t))` with `s[-i:] == t[:i]` and return `s + t[i:]`.
- If no overlap exists, return `s + t`.

Then try all six permutations of the three strings, fold them with `f(f(x, y), z)`, and keep the best candidate by length first, lexicographic order second.

The longest valid overlap is the right choice because merging with overlap `i` keeps both strings and saves exactly `i` characters: any shorter overlap yields a longer string for that order. `f` is not commutative, which is why every order is tried.

```text
merge(s, t):
    if s contains t: return s
    if t contains s: return t
    for i in min(len(s), len(t)) down to 1:
        if suffix(s, i) == prefix(t, i):
            return s + t[i:]
    return s + t

best = ""
for (x, y, z) in permutations of (a, b, c):
    cand = merge(merge(x, y), z)
    if best == "" or len(cand) < len(best)
       or (len(cand) == len(best) and cand < best):
        best = cand
return best
```

Every candidate is a valid common superstring: each merge only appends characters and keeps both operands intact. For a fixed order, the fold is a shortest superstring respecting that left-to-right arrangement, because each step removes the maximum possible overlap. An optimal answer induces some order by the first occurrences of the three strings, and that order's candidate is no longer than it, so the minimum over all six permutations has optimal length; the explicit length-then-lexicographic comparison selects the smallest string among ties.

## Complexity

- **Time:** `O(L²)` overall - six permutations, two merges each, and an overlap search that compares up to `L` slices of length `L`, with `L <= 100`.
- **Space:** `O(L)` - the candidate strings.

## Edge cases

- One string contains the other two - that string is returned directly.
- All three equal - the single string.
- No overlaps at all - every order concatenates, and the lexicographically smallest permutation wins.
- Overlap equal to the whole shorter string - handled by the containment checks before the loop.
- Tie in length but different content - the final lexicographic comparison decides.
- Single-character strings - overlap is at most one character.
- `merge` is order-sensitive - hence the permutation loop rather than a fixed fold.
