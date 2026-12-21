Levels deal `damage[i]` in order, and armor usable once can block at most `armor` damage on a single level. Starting health must stay strictly positive throughout; return the minimum starting health. With $n \le 10^5$ one might be tempted to simulate choices or binary search a health value, but the naive trap is worrying about the order of levels: every damage value is non-negative, so health never increases and the tightest moment is always the very end.

## The key observation

Let $T = \sum \text{damage}[i]$. If armor blocks $b$ damage in total, the final health is $H - (T - b)$, and since that is the minimum over the whole game we need $H - (T - b) \ge 1$. Armor blocks at most its value and at most the damage of the level it is used on, so the largest possible $b$ is $\min(\text{armor}, \max(\text{damage}))$, achieved on the most damaging level. Therefore $H = T - \min(\text{armor}, \max(\text{damage})) + 1$.

## Approach

Compute the sum and the maximum in one pass and apply the formula.

```text
total = sum(damage)
blocked = min(armor, max(damage))
return total - blocked + 1
```

For any strategy, blocked damage $b \le \min(\text{armor}, \max_i \text{damage}[i])$ because the armor is used on one level. Each level's net change to health is either `-damage[i]` or `-(damage[i] - b)`, both non-positive, so health is non-increasing and final health $\ge 1$ is necessary and sufficient for surviving the whole game. Hence $H \ge T - b + 1 \ge T - \min(\text{armor}, \max) + 1$. Using the armor on a maximum-damage level attains it: the final health is exactly 1, and since health never rises every earlier value is at least 1 too. The formula is both a lower bound and achieved.

## Complexity

- **Time:** $O(n)$ - one pass for the sum and maximum.
- **Space:** $O(1)$.

## Edge cases

- `armor = 0`: answer is `sum + 1`.
- `armor` larger than every damage: it still blocks only the maximum level, answer `sum - max + 1`.
- All damage zero: answer 1.
- `n = 1`: either 1 (armor covers it) or `damage[0] + 1`.
- Armor used on a non-maximum level: never better, since blocking is capped by that level's damage.
