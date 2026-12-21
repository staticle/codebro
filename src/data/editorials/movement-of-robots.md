Robots on a number line each move one unit per second in their own direction, and whenever two collide they instantly reverse. After `d` seconds, return the sum of pairwise distances between all robots, modulo `10^9 + 7`. Simulating seconds or collisions is the trap: `d` can be huge, collisions can happen mid-step between adjacent positions, and tracking which robot is which through a pile-up is fiddly. The distances, however, do not care which physical robot is where - only about the multiset of occupied positions.

## The key observation

Two equal robots meeting and reversing is indistinguishable from the two of them walking straight through each other and swapping identities: the set of occupied positions is identical at every moment. Since the answer sums distances over all pairs of positions and never uses identities, we may ignore collisions entirely. Each robot's final position is simply `nums[i] + d` if it moves right, `nums[i] - d` if it moves left.

## Approach

Compute every final position, sort them, and sum pairwise distances with a prefix sum:

- `pos = [x + d if dir == 'R' else x - d for x, dir in zip(nums, s)]`
- Sort `pos`.
- Scan left to right with `prefix`, the sum of already-seen positions: for the `i`-th (0-indexed) smallest position `x`, it is larger than each of the `i` earlier ones, so it adds `i * x - prefix` to the answer. Then `prefix += x`.

```text
for i from 0 to n-1:
    nums[i] += d if s[i] == "R" else -d
sort(nums)
ans = 0, prefix = 0
for i, x in enumerate(nums):
    ans += i * x - prefix
    prefix += x
return ans mod (10^9 + 7)
```

Invariant: after processing the first `i` sorted positions, `prefix` is their sum and `ans` is the sum of pairwise distances among them. Adding `x`, the next largest, contributes `x - y` for each earlier `y`, i.e. `i * x - prefix`; all other pairs are unchanged. Induction gives the total pairwise distance after the last position, and the pass-through equivalence gives the true final positions.

## Complexity

- **Time:** `O(n log n)` - the sort dominates; the prefix scan is linear.
- **Space:** `O(1)` extra beyond the input array (an in-place sort).

## Edge cases

- Collisions at half-seconds (robots at `0` and `1` moving toward each other): they swap instantly, and pass-through still predicts the same positions.
- Robots starting at the same coordinate: sorting handles duplicates, and their distance is zero.
- All moving the same direction: no collisions, positions just shift uniformly.
- Large `d`: positions can go far negative or positive; only the relative order matters.
- Modulo: the pairwise sum can exceed `10^9 + 7`, so reduce at the end (the reference does `% mod` on the final answer).
- One robot: the sum over an empty set of pairs is `0`.
