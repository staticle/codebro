Each second you may decrement one element of `nums`, mark `changeIndices[s]` if its value is already zero, or do nothing; return the first second by which every index can be marked, or `-1`. With `n, m <= 2000`, searching over schedules explodes, and the trap is to simulate greedily second by second without deciding which occurrences are worth marking.

## The key observation

Feasibility is monotone in `t`: if all indices can be marked within `t` seconds, the same schedule works for any larger `t` (extra seconds can be spent doing nothing). So binary search the answer. For a fixed `t`, an index only needs its **last** occurrence in the first `t` seconds to be marked - marking it earlier would only consume a second that could have decremented something, and it cannot be marked twice anyway. Every other second is a free decrement applied to whichever index still needs it.

## Approach

- `check(t)`: record `last[i]`, the last second in `[0, t)` at which index `i` appears.
- Sweep those seconds with a budget `decrement` of unused decrements. If second `s` is the last occurrence of its index `i`, require `decrement >= nums[i-1]`, subtract `nums[i-1]` from the budget, and count a mark. Otherwise increment the budget.
- Return whether all `n` indices were marked.
- Binary search `l = 1, r = m + 1`; if `l` ends past `m`, return `-1`.

```text
check(t):
    last[i] = last second < t containing i
    budget = 0, marked = 0
    for s in 0..t-1:
        i = changeIndices[s]
        if last[i] == s:
            if budget < nums[i-1]: return false
            budget -= nums[i-1]
            marked += 1
        else:
            budget += 1
    return marked == n

binary search the smallest t in [1, m] with check(t), else -1
```

The invariant is that the budget equals the number of seconds so far not used for marking, and each of those seconds can decrement any index. When `i` is marked, the `nums[i-1]` decrements it needs can be routed to it from earlier seconds precisely when the budget covers them; surplus decrements are harmless when spent on already-marked indices. Marking at last occurrences loses nothing, so if `check(t)` fails no schedule fits in `t` seconds, and monotonicity makes the binary search return the true minimum.

## Complexity

- **Time:** `O((n + m) log m)` - each check scans `t` seconds, and there are `log m` checks.
- **Space:** `O(n)` for `last`.

## Edge cases

- An index never in `changeIndices`: it never gets marked, every check fails, and the answer is `-1`.
- `nums[i] = 0`: no decrements needed, but a marking second is still required.
- All `nums` zero: the answer is when every index has appeared at least once.
- `m` seconds not enough: the binary search runs to `m + 1` and returns `-1`.
- Repeated occurrences of one index: only the last one within `t` marks; the rest are decrement seconds.
- Marking first and needing decrements later: the last-occurrence rule avoids exactly this mistake.
