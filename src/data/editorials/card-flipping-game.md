Each card shows one of its two numbers, and we choose an orientation per card. A value is **good** if it faces down on some card and faces up on none, and we want the smallest good value, or 0 if none exists. Trying all $2^n$ orientations is hopeless for $n \le 1000$; the useful angle is to ask, for a single value, whether it can be made good at all.

## The key observation

If a card has the same number on both sides, that number is always face up, so it can never be good. If a value never sits on both sides of one card, it can always be made good: orient every card showing it so that it faces down (legal, since the other side differs) and it faces up nowhere. So the answer is the smallest value that appears on some side but not on both sides of any card.

## Approach

Collect every value `v` with `fronts[i] == backs[i]` into a forbidden set. Then scan all fronts and all backs, track the minimum value not in the set, and return 0 if there is none.

```text
forbidden = {}
for i in 0..n-1:
    if fronts[i] == backs[i]: add fronts[i] to forbidden
ans = 0                                  # 0 means "none found"
for v in fronts and in backs:
    if v not in forbidden and (ans == 0 or v < ans):
        ans = v
return ans
```

Every card contributes both of its sides to the candidate scan, so any value that appears anywhere is considered. A forbidden value is excluded because of a card that shows it no matter how it is oriented. A non-forbidden value is attainable by the flipping argument above, so the minimum candidate is the minimum possible good value. The sentinel works because all card values are positive: 0 is returned only when no candidate exists.

## Complexity

- **Time:** $O(n)$ - one pass to build the forbidden set, one to find the minimum.
- **Space:** $O(n)$ for the set in the worst case.

## Edge cases

- All cards equal on both sides: every value is forbidden, answer 0.
- `fronts = [1]`, `backs = [2]`: both values are candidates, answer 1.
- A value on the front of one card and the back of another: still a candidate, since it can be turned face down everywhere.
- Repeated values: the set and the minimum absorb duplicates naturally.
- A value that appears on both sides of different cards but never the same card is fine - only the same-card collision is fatal.
