Rounds start every 15 minutes on the clock - 00:00, 00:15, ... - and we are given a login and logout time as `hh:mm`. If logout is earlier than login, play spans midnight. We count rounds played in full. The traps are all off-by-one: a round you joined late (09:31, so the 09:30 round is not full) must not count, a round you left early (10:14, so the 10:00 round is not full) must not count, the midnight wrap must be handled, and a very short session must yield 0 rather than a negative count.

## Approach

Convert both times to minutes since midnight; if logout is smaller, add 1440. Rounds are indexed by $k$ and span $[15k, 15k+15)$. Round $k$ was played in full exactly when $15k \ge \text{login}$ and $15k + 15 \le \text{logout}$, i.e. $k \ge \lceil \text{login}/15 \rceil$ and $k \le \lfloor \text{logout}/15 \rfloor - 1$. The count is therefore $\lfloor \text{logout}/15 \rfloor - \lceil \text{login}/15 \rceil$, clamped at zero. Integer arithmetic gives $\lceil a/15 \rceil = (a + 14) / 15$ with floor division.

```text
a = minutes(loginTime)
b = minutes(logoutTime)
if a > b:
    b += 1440
first = (a + 14) / 15    # ceil(a / 15): first round start at or after login
last  = b / 15           # floor: the boundary at or before logout
return max(0, last - first)
```

The formula counts exactly the round starts $k \cdot 15$ in $[\lceil a/15 \rceil \cdot 15, \lfloor b/15 \rfloor \cdot 15)$, and each such start has its full 15 minutes inside $[a, b]$ by construction. Clamping handles sessions shorter than a round or lying entirely inside one, where the raw difference is negative.

## Complexity

- **Time:** $O(1)$ - constant parsing and arithmetic.
- **Space:** $O(1)$.

## Edge cases

- Login exactly on a boundary (09:30): that round counts, since ceil does not move.
- Logout exactly on a boundary (10:15): the round ending at 10:15 counts, since floor gives the next boundary.
- Cross-midnight (21:30 to 03:00): adding 1440 gives 22 rounds - 10 before midnight plus 12 after.
- Session shorter than 15 minutes: the clamp returns 0.
- Login and logout inside the same round: 0.
- Login and logout are never equal by the constraints; the formula would return 0 for them.
