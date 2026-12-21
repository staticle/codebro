Distribute `money` dollars among `children` children: everyone gets at least 1, nobody gets exactly 4, all money is used - and maximize how many children get exactly 8. With `money <= 200` and `children <= 30` a search would fit, but the reference solves it with a four-case formula. The naive trap is the greedy that hands out as many 8s as possible: it fails when the leftover would be exactly 4.

## Approach

Reason from a baseline of 1 dollar per child: turning one child's share into 8 costs 7 extra dollars. So if `x` children get 8, the leftover `money - children - 7x` must be non-negative, giving `x <= (money - children) / 7`.

Four cases, checked in this order:

- `money < children`: someone would get less than 1, so it is impossible: `-1`.
- `money > 8 * children`: even giving everyone 8 leaves money over, which must go somewhere and pushes one child above 8: at most `children - 1`.
- `money == 8 * children - 4`: `children - 1` eights would leave exactly 4 for the last child, which is forbidden; one fewer eight works (8 to all but two, then 9 and 3): `children - 2`.
- otherwise: `(money - children) // 7`.

```text
if money < children: return -1
if money > 8 * children: return children - 1
if money == 8 * children - 4: return children - 2
return (money - children) // 7
```

Why the last case works: take `x = (money - children) // 7` children with 8, give 1 to everyone else, and hand the remainder `R = (money - children) mod 7` (between 0 and 6) to one non-8 child, who then holds `1 + R <= 7`. The only way this creates a forbidden 4 is `R = 3` with a single non-8 child - which means `x = children - 1` and `money = 8 * children - 4`, exactly the excluded case. With at least two non-8 children, `R = 3` is split as 1 + 2 instead. Since `money <= 8 * children` here, `x <= children`, so `x = children` only when everyone gets exactly 8.

## Complexity

- **Time:** `O(1)` - four arithmetic checks.
- **Space:** `O(1)`.

## Edge cases

- `money < children`: `-1`.
- `money == children`: everyone gets 1: `0`.
- `money == 8 * children`: every child gets 8: `children` (the formula returns it).
- `money == 8 * children - 4`: `children - 2`, the case the greedy gets wrong.
- `money == 8 * children - 3`: `children - 1`.
- `money > 8 * children`: `children - 1` even though there is more than 8 per child.
- `children = 2`: money 12 gives 0, money 15 gives 1, money 16 gives 2.
