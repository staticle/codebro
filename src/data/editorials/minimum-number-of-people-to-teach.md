You can teach one language, chosen from $1..n$, to any number of users, and want every friendship to have a common language afterwards - with as few taught users as possible. The naive traps are counting all users rather than only those in friendships that currently cannot communicate, teaching both endpoints of every incompatible pair blindly, or assuming friendships are transitive: fixing $(x, y)$ and $(y, z)$ does not automatically fix $(x, z)$, since each pair is judged independently.

## The key observation

Friendships that already share a language need nothing and their users should never be touched. For the remaining "bad" friendships, collect every involved user into a set $S$. After teaching language $L$ to some users, a bad pair communicates exactly when both its endpoints know $L$ - they share nothing already, and $L$ is the only language being added. So all endpoints in $S$ must know $L$ after teaching, and the cheapest way to achieve that for a fixed $L$ is to teach precisely those in $S$ who do not already know it: $|S| - \text{count}(L)$. Pick the $L$ that maximizes `count(L)`.

## Approach

- Write a helper `check(u, v)` that scans `languages[u-1]` and `languages[v-1]` for any common language.
- For each friendship `(u, v)`, if `check` fails, insert both `u` and `v` into a set `S`.
- Count, over all users in `S`, how many know each language.
- If `S` is empty return 0; otherwise return `|S| - max count`.

```text
S = empty set
for (u, v) in friendships:
    if not check(u, v):
        S.add(u)
        S.add(v)

cnt = counter of languages known by users in S
return |S| - max(cnt.values(), default = 0)
```

For any bad friendship, its endpoints are in $S$, and they communicate after teaching only if both know the taught language $L$, so at least $|S| - \text{count}(L)$ users must be taught - those in $S$ lacking $L$. Teaching exactly that set satisfies every bad pair, since each endpoint then knows $L$, and nothing else changes. Good friendships are untouched and remain valid. Therefore the optimum over a single taught language is $|S| - \max_L \text{count}(L)$, and users outside $S$ are never taught in an optimal solution because they appear in no unsatisfied pair. If $S$ is empty, every friendship already communicates and the answer is 0.

## Complexity

- **Time:** $O(f \cdot L_{\max}^2)$ for the pairwise language checks, plus $O(|S| \cdot L_{\max})$ for counting, where $f$ is the number of friendships and $L_{\max}$ the largest language list - at most 500 each, so roughly $10^8$ comparisons in the worst case, but typical inputs are far smaller.
- **Space:** $O(|S| + n)$ for the set and the language counter.

## Edge cases

- All friendships already share a language: 0.
- Exactly one bad friendship: 1, teach one endpoint the other's language.
- A language known by every user in $S$: cost 0 would mean a bad pair already shared it, so for a non-empty $S$ the cost is at least 1.
- Users in $S$ with disjoint language sets: any chosen language costs at least half of $|S|$.
- Friendships are not transitive: each pair is checked separately.
- 1-indexed users: the language list is accessed at `u - 1`.
