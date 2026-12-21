Bob has `numArrows` arrows to distribute over 12 scoring sections (0 to 11) after Alice has shot hers. Bob takes section $k$'s $k$ points only if he shoots strictly more arrows there than Alice; equal counts give Alice the points, and if both shot zero nobody scores. Return any allocation summing to `numArrows` that maximizes Bob's score. The section count is the whole story: only $2^{12} = 4096$ sets of won sections exist. The naive traps are greedy (highest section first ignores that beating Alice at 11 may cost more arrows than several lower sections are worth) and forgetting the leftover arrows.

## Approach

Every strategy is characterized by the set of sections Bob wins. To win section $i$ he needs at least `aliceArrows[i] + 1` arrows there; to lose it he can spend 0, since spending more could only flip it and never hurt. Enumerate every nonempty mask, accumulate `cost` and `score`, and keep the mask with the maximum score among those with `cost <= numArrows`.

Then build the answer: place `aliceArrows[i] + 1` arrows in each chosen section and dump all remaining arrows into section 0. Section 0 is worth nothing, so padding it never changes the score, and it keeps the total exactly `numArrows`.

```text
best = 0; bestMask = 0
for mask in 1 .. (1 << 12) - 1:
    cost = 0; score = 0
    for i in 0 .. 11:
        if mask has bit i:
            cost += aliceArrows[i] + 1
            score += i
    if cost <= numArrows and score > best:
        best = score; bestMask = mask
ans = [0] * 12
left = numArrows
for i in 0 .. 11:
    if bestMask has bit i:
        ans[i] = aliceArrows[i] + 1
        left -= ans[i]
ans[0] += left
return ans
```

The invariant is that `best` is the maximum score over all feasible masks examined. Any optimal allocation wins some set $W$; in it Bob spent at least `aliceArrows[i] + 1` in each $i \in W$, so $W$'s cost is within `numArrows` and it was considered - hence `best` is at least the optimum. Conversely the mask achieving `best` is feasible, and the construction wins every section in it: leftovers go to section 0, where they cannot affect any other section and add only 0 points even if they flip it. So the returned allocation attains at least `best`, and no higher score exists. Ties are broken by the first mask seen, which is allowed since any optimal allocation is accepted.

## Complexity

- **Time:** $O(2^{12} \cdot 12)$ - a constant, about 50k operations.
- **Space:** $O(12)$ for the answer and mask bookkeeping.

## Edge cases

- `numArrows` too small to beat anyone: no mask is chosen, all arrows go to section 0.
- Exactly enough arrows for a set of sections: `cost <= numArrows` allows equality, no leftovers.
- Huge `numArrows`: the best affordable mask wins; leftovers still go to 0.
- Section 0: worth 0 points, the natural dump for leftovers.
- Alice shot 0 in a section: Bob needs exactly one arrow to take it.
- Tied scores between masks: the first feasible one is returned; the spec allows any.
