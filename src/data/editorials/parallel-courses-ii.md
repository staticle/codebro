Schedule `n <= 15` courses in semesters, at most `k` courses per semester, respecting prerequisites, and minimize the number of semesters. The small `n` is the whole point: the set of completed courses fits in a 15-bit mask, so the state space is at most `2^15`. The naive trap is greedy - each semester, take any `k` available courses, say those unlocking the most others - which is not optimal, because which courses you take now decides what unlocks next. Resolving that choice requires exploring alternatives, and bitmask BFS does it exhaustively but cheaply.

## Approach

- Represent each course's prerequisites as a bitmask `d[i]` (bit `p` set when `p` must come before `i`).
- BFS over completed-course masks, starting from `0`; each BFS layer is one semester.
- From a mask `cur`, a course is available when `cur` contains all of `d[i]` and `i` is not yet taken.
- If at most `k` are available, take them all in one transition.
- Otherwise enumerate every submask of the available set with exactly `k` bits and enqueue each, skipping masks already seen.
- The goal mask has every course bit set; the layer where it is reached is the answer.

```text
d = [0] * (n + 1)
for (x, y) in relations:
    d[y] |= 1 << x
goal = (1 << (n + 1)) - 2
q = queue([(0, 0)])
seen = {0}
while q:
    cur, t = q.pop()
    if cur == goal: return t
    avail = 0
    for i in 1 .. n:
        if (cur & d[i]) == d[i]:
            avail |= 1 << i
    avail &= ~cur
    if popcount(avail) <= k:
        if (cur | avail) not in seen:
            seen.add(cur | avail); q.push((cur | avail, t + 1))
    else:
        s = avail
        while avail:
            if popcount(avail) == k and (cur | avail) not in seen:
                seen.add(cur | avail); q.push((cur | avail, t + 1))
            avail = (avail - 1) & s
```

Taking all available courses when there are at most `k` is safe: extra courses taken now satisfy prerequisites earlier and can never make a later semester harder, since the only costs are prerequisites and the per-semester cap. When more than `k` are available, any valid semester takes exactly `k` of them - taking fewer is dominated by adding another available course - so enumerating all `k`-submasks is complete. BFS visits masks in non-decreasing semester count, so the first time the goal is popped, `t` is minimal. The seen set is safe because a mask's future options depend only on which courses are done, not on their order.

## Complexity

- **Time:** `O(2^n * (n + C(n, k)))` - each mask scans courses and may enumerate `k`-submasks of the available set.
- **Space:** `O(2^n)` for the visited set and queue.

## Edge cases

- `k >= n`: the answer is the longest prerequisite chain.
- No relations: `ceil(n / k)` semesters.
- `k = 1`: exactly `n` semesters.
- A single chain: `n` semesters.
- `n = 1`: `1`.
- Dependencies where available courses exceed `k` for several semesters: exactly the case the submask enumeration exists for.
