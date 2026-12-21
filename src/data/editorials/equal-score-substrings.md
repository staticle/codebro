Decide whether a string can be cut into two non-empty parts whose letter scores are equal, where a letter's score is its $1$-based alphabet position (`a` = 1 through `z` = 26). The string is short ($n \le 100$), so the real trap is not performance but bookkeeping: recomputing each side's score for every split turns a trivial check into repeated summation, and forgetting that the right part must be non-empty admits the empty split at the end of the string. One sweep removes both problems.

## Approach

Compute the total score once, then walk the cut point from left to right, maintaining the left prefix sum and deriving the right side as total minus left. The loop runs over all characters except the last, so the right part always has at least one character.

```text
total = sum of score(c) for c in s
left = 0
right = total
for c in s excluding the last character:
    left += score(c)
    right -= score(c)
    if left == right:
        return true
return false
```

Correctness follows from the score being a sum of independent per-character terms: for a split after index $i$, the left score is exactly the prefix sum through $i$ and the right score is `total - left`, so the incremental updates `left += score(c)` and `right -= score(c)` keep both sides exact at every step. The loop enumerates precisely the valid splits — $i$ from $0$ to $n - 2$ — and returns as soon as any of them balances. Since a split either balances or it does not, and every split is examined, the sweep answers the question completely.

## Complexity

- **Time:** $O(n)$ — one pass to total the scores, one pass to sweep.
- **Space:** $O(1)$.

## Edge cases

- `"adcb"` is true: the split after `"ad"` gives $1 + 4 = 5$ on both sides.
- `"bace"` is false: prefix sums $2, 7, 13$ never match the remainders $20, 15, 9$.
- The split leaving an empty right part is never considered because the loop stops before the last character.
- Scores are $1$-based: `a` contributes $1$, not $0$, so a string of all `a`'s splits evenly only at even lengths.
- Both parts must be substrings of the original order — the sweep never reorders or skips characters.
- Minimum input length is $2$, so there is always exactly one split to test at worst.