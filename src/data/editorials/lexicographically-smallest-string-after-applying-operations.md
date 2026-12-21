We may repeatedly add `a` to every odd-indexed digit (mod 10) or rotate the string right by `b`, and want the lexicographically smallest string reachable. A greedy strategy is tempting - apply whichever operation improves the current string - but it is wrong: rotating changes which positions are odd, so an operation that looks bad now can unlock a better one later. The saving constraint is that the reachable state space is tiny even though `s` can have length 100, so the reference simply explores all of it with BFS.

## Approach

- Start a queue with `s`, and a visited set containing `s`. Track `ans = s`.
- Repeatedly pop a string `t`: update `ans` with the minimum of `ans` and `t`.
- Generate the two neighbours: `t1` by adding `a` to every odd index mod 10, and `t2` by rotating right by `b` (last `b` characters moved to the front).
- Push each neighbour that has not been seen, marking it visited.
- When the queue drains, return `ans`.

```text
q = [s]; vis = {s}; ans = s
while q:
    t = q.pop()
    ans = min(ans, t)
    t1 = add_a_to_odd_positions(t)
    t2 = t[-b:] + t[:-b]
    for u in (t1, t2):
        if u not in vis:
            vis.add(u)
            q.push(u)
return ans
```

The state space is finite and small. Rotations form a cycle whose length divides `n / gcd(n, b)`, so there are at most that many distinct rotations. The add operation only changes odd positions, each by a multiple of `a` mod 10, and all odd positions move together, so there are at most `10 / gcd(a, 10)` distinct digit shifts (the even positions never change at all). Their product bounds the total number of reachable strings - at most a few hundred for `n <= 100` - regardless of operation order. BFS from `s` with a visited set visits exactly the reachable set: every enqueued string is reachable by construction, and every reachable string is eventually generated because the search applies both operations to every visited state. Taking the minimum over exactly that set is therefore the true optimum, not a greedy approximation.

## Complexity

- **Time:** $O(n \cdot R)$ where $R \le (n/\gcd(n,b)) \cdot (10/\gcd(a,10))$ is the number of reachable strings - each state costs $O(n)$ to transform and hash.
- **Space:** $O(n \cdot R)$ for the visited set and queue.

## Edge cases

- `a` shares a factor with 10 (e.g. `a = 5`): only two odd-digit shifts exist, shrinking the state space.
- `b` shares a factor with `n`: fewer distinct rotations.
- `b` odd: a rotation swaps the parity of positions, so the add operation can then affect what were originally even positions - the BFS covers this, which is exactly why greedy fails.
- The initial string is already smallest: it is the only state or wins the minimum.
- `n = 2`: the only odd index is 1 and rotations alternate the two positions.
- All digits equal: every operation preserves the string, so one state is explored.
