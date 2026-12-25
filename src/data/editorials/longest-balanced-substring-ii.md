Same balancedness question — all distinct characters of the substring appear equally often — but over the alphabet $\{a, b, c\}$ with $n$ up to $10^5$. The $O(n^2)$ scan of the easier version is $10^{10}$ steps here, and two traps follow: balance is not monotone, so no sliding window works; and a single global prefix-state trick is not enough, because a balanced substring with two distinct characters has the third character's count at $0$ and fails an "all three counts equal" test. The reference solution splits the problem by the number of distinct characters a balanced substring can have.

## Approach

Every balanced substring has $1$, $2$, or $3$ distinct characters, and each case gets its own linear pass. For one character: the longest run of a single repeated character. For two characters $x, y$: restrict to maximal runs containing only $x$ and $y$, scan a prefix difference $d$ ($+1$ for $x$, $-1$ for $y$), and use a first-occurrence map — two positions with equal $d$ bracket a substring with equal $x$ and $y$ counts. For three characters: scan the global prefix state `(cntA - cntB, cntB - cntC)` with a first-occurrence map seeded at `(0,0) -> -1`; equal states bracket a substring where all three counts are equal. The answer is the maximum of the families.

```text
best = longest run of a single repeated character
for each pair (x, y) among {a,b}, {b,c}, {a,c}:
    best = max(best, calc2(x, y))
best = max(best, calc3())
return best
calc2(x, y):
    best = 0; i = 0
    while i < len(s):
        skip characters outside {x, y}
        pos = {0: i - 1}; d = 0        // first occurrence of each prefix difference
        while i < len(s) and s[i] in {x, y}:
            d += (s[i] == x) ? 1 : -1
            if d in pos: best = max(best, i - pos[d])
            else: pos[d] = i
            i += 1
```

Correctness: within a maximal $\{x,y\}$ run, a substring has equal $x$ and $y$ counts exactly when its endpoints see the same prefix difference, and storing the earliest index per difference maximizes length at every end. A two-character balanced substring contains no third character, so it lies inside such a run and is found by its pair. A three-character balanced substring has all counts positive and equal exactly when the prefix state `(ca - cb, cb - cc)` repeats; the `(0,0) -> -1` seed handles substrings starting at index $0$. The families are disjoint — `calc3` can only find substrings with all three counts positive, `calc2` only runs without the third character, `calc1` only single-character runs — and together they cover every balanced substring.

## Complexity

- **Time:** $O(n)$ — five linear scans total (one run pass, three pair passes, one state pass).
- **Space:** $O(n)$ for the first-occurrence maps; differences are bounded by the run length.

## Edge cases

- `"abbac"` gives $4$ via `abba` in the pair pass for $(a, b)$.
- `"aabcc"` gives $3`; `"aba"` gives $2$.`
- A long single-character run is only found by the run pass: the pair and state tests never see a one-character balanced substring.
- `calc2` resets its map per maximal run so differences from before a third character cannot leak across.
- Strings with no repeated prefix states fall back to the trivial single-character answer.