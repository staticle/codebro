Friends are paired up, and a friend `x` is unhappy when some `u` - whom `x` prefers over its own partner - prefers `x` over `u`'s partner. With `n` up to 500, testing every quadruple is too slow, but the definition is local: for each `x` only the friends ranked above `x`'s partner matter, and each of those is checked with two ranking lookups. The traps are counting a friend twice (several `u` may qualify) and forgetting that `u`'s partner is not necessarily at the end of `u`'s list.

## Approach

- Build `rank[i]`: a map from each friend to its position in `preferences[i]`.
- Build `partner[x]` from `pairs`, in both directions.
- For each `x`: let `y = partner[x]`, then walk `u` over the friends `preferences[x]` ranks before `y`.
- Let `v = partner[u]`; if `rank[u][x] < rank[u][v]`, then `u` prefers `x` over `v`, so mark `x` unhappy and stop checking further `u`.
- Return the number of marked friends.

```text
rank[i] = {friend: position for position, friend in preferences[i]}
partner = {}
for (a, b) in pairs: partner[a] = b; partner[b] = a
ans = 0
for x in 0..n-1:
    y = partner[x]
    for u in preferences[x] up to but excluding y:
        v = partner[u]
        if rank[u][x] < rank[u][v]:
            ans += 1
            break
return ans
```

Friend `x` is unhappy exactly when there exists `u` satisfying both conditions: `x` prefers `u` over `y`, and `u` prefers `x` over `v`. The inner loop enumerates precisely the candidates for the first condition - friends ranked before `y` - in decreasing preference order, and the comparison `rank[u][x] < rank[u][v]` is exactly the second condition, since a smaller rank means more preferred. The `break` after the first success ensures each unhappy friend is counted once even if several `u` would qualify, and a friend with no qualifying `u` is never counted. Ranks are well defined because each preference list contains every other friend exactly once.

## Complexity

- **Time:** `O(n^2)` - in the worst case each friend scans `O(n)` candidates, each checked in constant time.
- **Space:** `O(n^2)` for the rank maps over all friends.

## Edge cases

- `n = 2`: the only pair is mutual, so nobody is unhappy, answer 0.
- Mutual top preference between partners: both are happy.
- Every friend unhappy (e.g. the third example): each is counted once despite multiple qualifying `u`.
- A friend `u` may prefer `x` even though `x` does not prefer `u` back - that alone does not make `x` unhappy.
- `pairs` may list a couple in either order; the partner map handles both.
- Preferences are unique, so rank comparisons never tie.
