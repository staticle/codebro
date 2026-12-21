Given a string `word`, one operation changes any position to any lowercase letter. Return the minimum operations needed so that no two adjacent characters are almost-equal, meaning equal or adjacent in the alphabet (`|a - b| <= 1`). The length is at most 100. The naive trap is counting every conflicting adjacent pair: `"aaaaa"` has four conflicts but only two operations are needed, because changing one character can fix both pairs around it. Simulating actual replacements is also unnecessary - the letters chosen never matter, only how many changes are forced.

## The key observation

Scan left to right. At the first conflicting pair `(i-1, i)`, at least one of the two positions must change. Change `word[i]` rather than `word[i-1]`, because it also touches the next pair `(i, i+1)`, and a replacement can be chosen to avoid both neighbors at once: of 26 letters, at most 6 are forbidden (3 almost-equal to `word[i-1]` and 3 to `word[i+1]`). One operation resolves this conflict, can leave the next pair clean, and the scan continues at `i + 2`.

This is optimal. The conflicting pairs form a subgraph of a path, and every operation covers at most two adjacent conflicts - exactly a vertex cover. The greedy that takes the leftmost uncovered conflict and pays at its right endpoint builds a maximum matching of that path, and for a path (bipartite) the minimum vertex cover equals the maximum matching. So counting non-overlapping conflicts is both a lower bound and achievable.

## Approach

```text
ans = 0
i = 1
while i < len(word):
    if abs(word[i] - word[i-1]) <= 1:
        ans += 1
        i += 2
    else:
        i += 1
return ans
```

A run of `L` identical letters is the clearest case: the greedy counts `floor(L/2)`, matching the fact that one change can separate at most two neighbors.

## Complexity

- **Time:** `O(n)` - each index is visited once.
- **Space:** `O(1)`.

## Edge cases

- Single character: 0 operations.
- Already clean (`"abc"`): 0.
- Difference exactly 1 (`"ab"`): almost-equal - the test is `< 2`, not `== 0`.
- `"a"` and `"z"`: not almost-equal; the alphabet is not circular.
- All identical (`"aaaaa"`): `floor(5/2) = 2`.
- Alternating near letters (`"ababab"`): greedy counts 3 for 6 letters.
- Conflicts separated by a clean pair: each run is handled independently.
