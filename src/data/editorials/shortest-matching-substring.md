Pattern `p` has exactly two stars, so it is `a*b*c` with literal (possibly empty) parts `a`, `b`, `c`. Find the shortest substring of `s` matching it, where a star matches any sequence including empty. The empty substring is allowed (`s = "a"`, `p = "**"` gives `0`). The trap is regex-style backtracking or an `O(n^2)` DP over stars: with `n` up to `10^5` that is too slow, and empty parts break naive "find a, then b, then c" code that forgets boundary positions.

## The key observation

Any matching substring can be trimmed to start exactly where its `a` part matches and end exactly where its `c` part matches - the stars absorb whatever is trimmed - so the shortest match is determined by a triple of occurrence positions: `a` at `i`, `b` at `j >= i + |a|`, `c` at `l >= j + |b|`, with length `l + |c| - i`. Enumerating all occurrences with KMP and combining them with monotonically advancing pointers finds the best triple in linear time.

## Approach

- Split `p` at the two stars into `a`, `b`, `c`.
- Find every start position of each part in `s` with KMP; for an empty part that is every position `0..n`.
- Keep pointers `j`, `k` into the `b` and `c` lists. For each start `i` of `a`: advance `j` until `B[j] >= i + |a|`, advance `k` until `C[k] >= B[j] + |b|`, and update the answer with `C[k] + |c| - i`.
- The lists are sorted and the thresholds only grow with `i`, so `j` and `k` never move backward.

```text
a, b, c = p.split('*')      # exactly two stars
A = kmp_starts(s, a)        # empty part -> 0..n
B = kmp_starts(s, b)
C = kmp_starts(s, c)
ans = n + 1; j = 0; k = 0
for i in A:
    while j < len(B) and B[j] < i + len(a): j += 1
    if j == len(B): break
    while k < len(C) and C[k] < B[j] + len(b): k += 1
    if k == len(C): break
    ans = min(ans, C[k] + len(c) - i)
return ans if ans <= n else -1
```

Every candidate built this way is a genuine match: `a` sits at `i`, `b` at `B[j]` after it, `c` at `C[k]` after that, and the stars cover the gaps. Conversely, for a fixed `i` the best choice is the smallest feasible `B[j]`, since a later `b` can only push `c` later and increase the length; the same holds for `k` given `j`. The two pointers find exactly those smallest feasible positions, and they are monotone in `i`, so skipping positions for later `i` is safe. Every `a` occurrence is tried, hence the minimum over all valid triples is found; if none exists, `ans` stays `n + 1` and `-1` is returned.

## Complexity

- **Time:** `O(n + |p|)` - three KMP scans plus one pass over the occurrence lists.
- **Space:** `O(n)` - the occurrence lists.

## Edge cases

- `p = "**"`: all parts empty, the first triple gives length `0`.
- Empty middle part: `b` matches at the same position where `a` ends.
- Empty `a` or `c`: position `n` is a valid occurrence, so a match can end at the string's end.
- Overlapping occurrences of a part are all listed by KMP.
- No triple in order: returns `-1`.
- A part longer than `s`: its list is empty, returns `-1`.
