Groups of customers arrive one at a time, each group eats its whole size, and donuts come in batches of `batchSize` that must be finished before the next batch opens. A group is happy if its first customer gets a fresh donut, meaning no leftover from the previous group. Groups may be reordered freely; maximize the happy ones. With up to 30 groups, enumerating permutations is hopeless, and greedy pairing of remainders is not obviously right.

## The key observation

Only `groups[i] mod batchSize` matters. Serving a group with remainder `r` changes the leftover from `m` to `(m + r) mod B`, and the group is happy exactly when `m = 0`. Groups with remainder 0 leave `m` unchanged, so they can be served first and all made happy; count them and remove them. For the rest, a state is the multiset of remaining remainders - counts `c_1..c_{B-1}` - and the leftover `m` is determined by that state, because `m` is the total remainder sum minus the sum still left, modulo `B`. That is why a memo keyed by the counts alone is enough.

## Approach

- Count groups with remainder 0 into the answer and drop them.
- Encode the counts of remainders `1..B-1` in 5 bits each (at most 30 groups fit).
- Define `dfs(state, m)` as the best number of happy groups obtainable from the remaining ones, given leftover `m`.
- At each call the next group is happy iff `m == 0`, worth a bonus of one.
- Try every remainder with a positive count, recurse with `(m + r) mod B`, take the maximum, and memoize.

```text
ans = count of groups with groups[i] mod B == 0
state = counts of remainders 1..B-1, 5 bits each
memo = {}

function dfs(state, m):
    if state == 0: return 0
    if state in memo: return memo[state]
    best = 0
    bonus = (m == 0)
    for r = 1 .. B-1:
        if count(state, r) > 0:
            best = max(best, bonus + dfs(state with one r removed, (m + r) mod B))
    memo[state] = best
    return best

return ans + dfs(state, 0)
```

Induction on the number of remaining groups proves optimality. The first served group is some remainder `r` with positive count; it is happy exactly when `m = 0`, and afterwards the leftover is `(m + r) mod B`. The recursive call is optimal for the rest by induction, so maximizing over `r` is optimal for this state. Remainder-0 groups contribute one happy group each, can be placed first, and never change `m`, so counting them up front is safe. Finally, `m` is a function of the state, so caching by state never mixes two different leftovers.

## Complexity

- **Time:** `O(B * product(c_r + 1))` - each state tries at most `B - 1` moves.
- **Space:** `O(product(c_r + 1))` - the memo table, bounded by distributing 30 groups over at most 8 classes.

## Edge cases

- `B = 1`: every remainder is 0, so every group is happy.
- All group sizes multiples of `B`: the answer is the number of groups.
- A single group: happy if it starts at leftover 0, which it always does, so 1.
- Repeated remainders are handled by the counts, not by identity.
- Group sizes up to `10^9`: only the remainder is ever used.
