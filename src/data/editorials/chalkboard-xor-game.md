Players alternately erase one number; erasing a number that makes the total XOR zero loses, and starting your turn when the XOR is already zero wins. With `n` up to 1000, a full game tree is exponential. The outcome collapses to a parity check.

## The key observation

If the XOR is zero at the start of your turn, you have already won. Otherwise:

- With an even number of elements, there is always a safe erase: if removing every element made the XOR zero, then every element would equal the current XOR `X`, and the XOR of an even number of copies of `X` would be `0`, contradicting `X != 0`.
- With an odd number of elements and nonzero XOR, every erase hands the opponent an even count - and if the erase makes the XOR zero, you lose immediately.

So the player facing an even count always wins, and the player facing an odd count with nonzero XOR always loses.

## Approach

- Compute the XOR of all elements.
- Return `true` when the length is even or the XOR is `0`.

```text
x = 0
for v in nums:
    x ^= v
return len(nums) % 2 == 0 or x == 0
```

The characterization is proved by induction on the count. For zero XOR the rule gives the win directly. For an even count with nonzero XOR, the safe erase above leaves an odd count with nonzero XOR, which is losing for the opponent. For an odd count with nonzero XOR, any erase leaves an even count: if the XOR became zero the mover has already lost, otherwise the opponent faces an even count and wins. The base case of one element agrees: `[0]` starts at XOR zero and wins, `[x]` for `x != 0` forces the only erase to zero and loses. The code evaluates exactly this predicate.

## Complexity

- **Time:** `O(n)` - one XOR pass.
- **Space:** `O(1)`.

## Edge cases

- `[0]`: XOR is zero, Alice wins.
- `[5]`: odd count, nonzero XOR, Alice loses.
- `[1, 1, 2]`: XOR `2`, odd count - `false`.
- `[1, 2, 3]`: XOR zero - `true`.
- `[0, 1]`: even count - `true`; Alice erases the `0`, not the `1`.
- Repeated equal values with even multiplicity cancel to XOR zero.
