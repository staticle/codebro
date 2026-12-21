`word` is split into `numFriends` non-empty parts in every possible way; all parts from all splits land in a box, and we want the lexicographically largest part. Enumerating every split is hopeless - the number of compositions is exponential - and `word` can have 5000 characters. The naive trap is to look only at suffixes or only at prefixes: the best part can be a middle window.

## The key observation

In any split, no part can be longer than `L = n - (numFriends - 1)`, because the other `numFriends - 1` parts each need at least one character. Conversely, every window `word[i : i + L]`, clipped at the end, occurs in some split: the remaining characters total exactly `numFriends - 1` and can be handed out as one-character parts, with extras appended to a neighboring part. A part shorter than `L` is a prefix of the window starting at the same index, so it can never beat the best window. The special case `numFriends = 1` has a single split, the whole word.

## Approach

If `numFriends == 1`, return `word`. Otherwise take the maximum of `word[i : i + n - numFriends + 1]` over all start indices `i`.

```text
if numFriends == 1: return word
L = n - numFriends + 1
ans = ""
for i in 0..n-1:
    ans = max(ans, word[i : i + L])
return ans
```

Every part of every split has length at most `L` and is a prefix of the window at its start index, so the answer is at most the best window. Every window belongs to some valid split, so the answer is at least the best window. When `numFriends = 1` the only part is `word` itself, and the window formula would be wrong there: for `i > 0`, `word[i : i + n]` is a suffix, which can exceed `word` (for example `"ab"` versus `"b"`), hence the special case.

## Complexity

- **Time:** `O(n * L)` character comparisons in the worst case, that is `O(n^2)`; with `n <= 5000` this is fine.
- **Space:** `O(n)` for the slices, or `O(1)` with index-based comparisons.

## Edge cases

- `numFriends = 1`: the whole word.
- `numFriends = n`: `L = 1`, the answer is the largest single character.
- All identical characters: every window ties, the answer is `L` copies of that character.
- A `word` starting with its largest character: the first window usually wins, but later windows must still be compared.
- Windows near the end are shorter than `L`; they are still valid parts and are included in the maximum.
- Ties are harmless: any of the equal windows is realizable.
