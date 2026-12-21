Every round clears either 2 or 3 tasks of a single difficulty, and the goal is to clear everything in as few rounds as possible. With up to `10^5` tasks whose values reach `10^9`, the array itself is irrelevant beyond its multiplicities: two tasks with the same value behave identically, so count them in a hash map. The naive trap is searching combinations of 2s and 3s per difficulty - there is a closed form. The one impossible case is a difficulty with exactly one task: neither 2 nor 3 can clear it, and every larger count is reachable.

## Approach

1. Count how many tasks share each difficulty.
2. For each count `c`: if `c == 1`, return `-1`.
3. Otherwise add `ceil(c / 3)`, computed in integers as `c // 3 + (c % 3 != 0)`.

```text
cnt = frequency map of tasks
ans = 0
for c in cnt.values():
    if c == 1:
        return -1
    ans += c // 3
    if c % 3 != 0:
        ans += 1
return ans
```

Why `ceil(c / 3)` is achievable for every `c >= 2`: write `c = 3q + r`. For `r = 0` use `q` rounds of three. For `r = 2` use `q` rounds of three plus one round of two. For `r = 1` (so `c >= 4`) use `q - 1` rounds of three plus two rounds of two. The lower bound is that any round removes at most 3 tasks, so at least `ceil(c / 3)` rounds are needed for that difficulty; the constructions hit it. Difficulties are independent because a round only touches one level, so the total is the sum of the per-level minima.

## Complexity

- **Time:** `O(n)` - one pass to count, then one pass over the distinct values.
- **Space:** `O(u)` for the map, where `u` is the number of distinct difficulties.

## Edge cases

- A count of 1 anywhere makes the whole answer `-1`, even if other levels are fine.
- A single-task array is `-1`.
- Count 2 needs one round of two; count 4 needs two rounds of two, not `3 + 1`.
- Count 7 is `3 + 2 + 2`, three rounds.
- Counts divisible by 3 are exactly `c / 3` rounds.
- Values up to `10^9` only affect the map keys, not the arithmetic; the answer fits easily in an integer.
