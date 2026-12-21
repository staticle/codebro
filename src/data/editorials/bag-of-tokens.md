Each token can be played face-up (spend its value in power, gain one score) or face-down (gain its value in power, lose one score), at most once, and we want the maximum score reachable from a starting power. There are at most 1000 tokens. The naive trap is dynamic programming over subsets or over every order of plays; but the identity of a token only matters through its value, and the two pointers of the reference exploit that.

## The key observation

Sort the tokens. When you play face-up, you should spend the cheapest available token: you gain the same one point regardless of which token paid, and keeping expensive tokens preserves future options. When you cash a token face-down to refill power, you should use the most expensive one: you lose the same one point but gain the most power. So all decisions collapse to two indices `i` (cheapest unplayed) and `j` (most expensive unplayed).

## Approach

- Sort `tokens`, set `score = 0`, `best = 0`, `i = 0`, `j = n - 1`.
- While `i <= j`:
  - If `power >= tokens[i]`, play it face-up: subtract `tokens[i]`, increment `i` and `score`, and update `best`.
  - Else if `score > 0`, cash the most expensive token: add `tokens[j]`, decrement `j` and `score`.
  - Else stop - nothing can be played.
- Return `best`, not the current score: a final cash-in may lower the score after the best was already recorded.

```text
sort(tokens)
best = score = 0
i, j = 0, n - 1
while i <= j:
    if power >= tokens[i]:
        power -= tokens[i]; i += 1; score += 1
        best = max(best, score)
    elif score > 0:
        power += tokens[j]; j -= 1; score -= 1
    else:
        break
return best
```

The exchange argument gives correctness: any play sequence uses some multiset of tokens face-up and the rest face-down, and its net score is `#face-up - #face-down`. Replacing a face-up token by a cheaper unplayed one never decreases power at any point, and replacing a cashed token by a more expensive one never decreases it either, so the greedy's power is at least that of any sequence with the same score trajectory. The loop therefore reaches every score that is attainable, and `best` records the maximum. Cashing only happens when no face-up is affordable, so it is precisely the move that unlocks more points.

## Complexity

- **Time:** `O(n log n)` for the sort, then `O(n)` for the two pointers.
- **Space:** `O(1)` auxiliary beyond the sorted array.

## Edge cases

- Empty token list: the loop does not run, answer `0`.
- No token affordable and score `0`: `[100]` with power `50` gives `0`.
- A single cheap token: played face-up once, answer `1`.
- Cashing must stop at `score == 0`, otherwise the score would go negative.
- All tokens affordable: every one is played face-up, answer `n`.
- Power far below every token but score already earned: cash the largest, then buy cheap ones.
