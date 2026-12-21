Each person may send a friend request to another person unless one of three conditions blocks it, and we count the total number of directed requests. With up to $2 \cdot 10^4$ people, checking every ordered pair is about $4 \cdot 10^8$ predicate evaluations - the naive trap. The decisive constraint is the age range: only 120 distinct ages exist, so people of the same age are interchangeable and can be grouped.

## The key observation

Whether `x` may send to `y` depends only on the two ages. So count how many people have each age, decide for each pair of ages whether a request is allowed, and multiply by the counts. For equal ages the sender is not allowed to send to themself, so one pair per sender must be removed. The half-age rule is safest as integer arithmetic: `ay <= ax / 2 + 7` is equivalent to `2 * ay <= ax + 14`.

## Approach

Build `cnt[1..120]`. For every pair of ages `(ax, ay)` with both counts positive, apply the three blocking conditions: `2*ay <= ax + 14`, `ay > ax`, and `ay > 100 and ax < 100`. If none blocks, add `cnt[ax] * cnt[ay]`, and when `ax == ay` subtract `cnt[ax]` for the self-pairs. Sum over all pairs.

```text
cnt[age] += 1 for each age
ans = 0
for ax in 1..120 where cnt[ax] > 0:
    for ay in 1..120 where cnt[ay] > 0:
        if 2*ay <= ax + 14: continue
        if ay > ax: continue
        if ay > 100 and ax < 100: continue
        ans += cnt[ax] * cnt[ay]
        if ax == ay: ans -= cnt[ax]
return ans
```

Requests are exactly the ordered pairs of distinct people satisfying the allowed predicate. Grouping by age counts each such pair once in the product, and the self-correction is only needed for equal ages because `x != y` is automatic across different age groups. The integer form is equivalent to the float condition for all integer ages, so the predicate is exact. Hence the sum is the total number of requests.

## Complexity

- **Time:** $O(n + 120^2)$ - one pass over the people plus a constant number of age pairs.
- **Space:** $O(120)$ for the counts.

## Edge cases

- `[16, 16]`: both send to each other, answer 2.
- `[14, 14]`: `14 <= 0.5 * 14 + 7 = 14` blocks both directions, answer 0.
- `[15, 15]`: allowed (`15 > 14.5`), answer 2.
- `[16, 17, 18]`: `17 -> 16` and `18 -> 17`, answer 2.
- `[20, 30, 100, 110, 120]`: requests exist only among people aged over 100, answer 3.
- Duplicate ages: handled by the counts rather than by pairs of people.
