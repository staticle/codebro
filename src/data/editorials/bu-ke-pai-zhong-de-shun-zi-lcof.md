Five cards are drawn from a deck and you must decide whether they form a straight: five consecutive values. Cards 2-10 stand for themselves, A is 1, J/Q/K are 11/12/13, and a joker (0) can stand for any number. A is never 14, so 10-J-Q-K-A is not a straight. The array always has length 5 with values in [0, 13]. The naive traps are trying every joker assignment, or sorting and counting gaps while accidentally allowing a wrap-around ace.

## Approach

Ignore the jokers and look only at the real cards. Keep them in a set, remember the smallest and largest, and reject a repeated non-joker immediately: with exactly five cards, two equal real cards can never become five distinct consecutive values.

If all real cards are distinct, the hand can be completed with jokers exactly when `max - min <= 4`. The distinct real values then fit inside a window of at most five consecutive numbers, and the number of missing values in that window is `(max - min + 1) - distinct`, which is at most `5 - distinct`, the number of jokers. So the jokers fill every hole, and any leftover jokers extend the run outside the window.

```text
seen = empty set
lo = +infinity
hi = -infinity
for card in nums:
    if card == 0: continue
    if card in seen: return false
    seen.add(card)
    lo = min(lo, card)
    hi = max(hi, card)
return hi - lo <= 4
```

The invariant is that after each card, `seen` holds exactly the distinct non-joker values read so far and `lo`/`hi` are their extremes, so the final test is applied to the whole hand. Rejecting duplicates is necessary: five cards with a repeated real value have at most four distinct values and cannot cover five consecutive ones even with jokers. The span test is sufficient by the counting argument above. When there are no real cards, `hi - lo` is negative infinity in the reference and the function returns true, which is right: the jokers can represent any straight.

## Complexity

- **Time:** `O(1)` - at most five cards are processed.
- **Space:** `O(1)` - at most five entries in the set.

## Edge cases

- No real cards (all zeros): return true.
- A duplicate real card, e.g. `[0, 1, 1, 2, 3]`: false, jokers do not help.
- `[1, 10, 11, 12, 13]`: span 12, false - A cannot be 14.
- Jokers in the middle, `[0, 0, 1, 2, 5]`: span 4, true.
- Jokers at the ends, `[0, 1, 2, 3, 4]`: span 4, true.
- A gap larger than the number of jokers cannot occur when the span is at most 4, so no extra gap check is needed.
