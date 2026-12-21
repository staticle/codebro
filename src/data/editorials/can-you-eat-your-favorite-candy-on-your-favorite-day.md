Candies must be eaten in type order, between 1 and `dailyCap` per day, starting on day 0. For each query `(favoriteType, favoriteDay, dailyCap)`, decide whether a candy of the favorite type can be eaten on that day. Days go up to `10^9`, so the trap is simulating a schedule per query; only the range of how many candies can have been eaten by a given day matters.

## The key observation

Type `t` occupies the cumulative positions `s[t]+1 .. s[t+1]`, where `s` is the prefix sum of `candiesCount`. On day `d` you have eaten at least `d` candies before it (one per day) and at most `(d+1) * cap` by its end. You can still eat a type-`t` candy on day `d` exactly when the minimum eaten before the day has not passed type `t` (`d < s[t+1]`) and the maximum eaten by the end of the day has reached it (`(d+1) * cap > s[t]`).

## Approach

Compute `s` once with a running prefix sum. For each query, evaluate the two inequalities and append the boolean. That is the entire algorithm: no simulation and no binary search.

```text
s[0] = 0
for i = 0 .. n-1:
    s[i+1] = s[i] + candiesCount[i]
answer = []
for (t, day, cap) in queries:
    least = day
    most = (day + 1) * cap
    answer.append(least < s[t+1] and most > s[t])
return answer
```

Necessity: if you eat type `t` on day `d`, then before day `d` you ate fewer than `s[t+1]` candies (otherwise type `t` is finished) and at least `d`; and by the end of day `d` you ate more than `s[t]` (otherwise you never reached type `t`) and at most `(d+1) * cap`. Sufficiency: the number eaten each day is freely adjustable, so the total after `d` days can be any integer in `[d+1, (d+1) * cap]`, and the total before day `d` any integer in `[d, d * cap]`. The two inequalities guarantee these ranges overlap the block `(s[t], s[t+1]]`, so a legal pacing exists that leaves a type-`t` candy for day `d`. Hence the conditions are exact.

## Complexity

- **Time:** `O(n + q)` - one prefix pass and constant work per query.
- **Space:** `O(n)` for the prefix sums.

## Edge cases

- `favoriteType = 0`: `s[0] = 0`, so the second condition is automatic.
- `favoriteDay = 0`: `least = 0`, so the first condition is automatic and the answer is `dailyCap > s[t]`.
- A day after all candies are gone: `day >= s[n]` makes the first condition false.
- `(day + 1) * cap` can reach about `10^18`, so 64-bit arithmetic is required (Python integers are unbounded).
- The last type: `s[t+1]` is the total number of candies.
