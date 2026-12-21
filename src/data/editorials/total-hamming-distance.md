Sum the Hamming distance over all unordered pairs of numbers. With `n` up to `10^4`, the pairwise loop is `O(n^2)` - about `10^8` popcounts - and is the naive trap: slow in interpreted languages and wasteful, because the structure is much simpler. The key observation is that bits do not interact: the distance between two numbers is the number of positions where they differ, so the total is a sum over bit positions.

## The key observation

Fix bit position `b`. Count `a` numbers with that bit set and `n - a` without it. A pair contributes 1 at this position exactly when one member has the bit and the other does not, which happens `a * (n - a)` times. Sum over all positions.

## Approach

- For each bit `b` in `0..31`, count how many `x` in `nums` have `(x >> b) & 1`.
- Add `ones * (n - ones)` to the answer.

```text
ans = 0
n = len(nums)
for b in 0..31:
    ones = count of x in nums with (x >> b) & 1
    ans += ones * (n - ones)
return ans
```

Since `Hamming(x, y)` is the sum over `b` of an indicator that bit `b` differs, swapping the sums gives: total = sum over `b` of the number of pairs differing at `b`. At a fixed bit the array splits into the `a` ones and the `n - a` zeros, and exactly the cross pairs differ, giving `a(n - a)`. Each unordered pair is counted once for every differing bit, which is precisely its distance.

## Complexity

- **Time:** `O(32 n)` = `O(n)` - 32 constant-width passes.
- **Space:** `O(1)`.

## Edge cases

- `n = 1`: no pairs, answer 0.
- All numbers equal: 0.
- Zeros and ones mixed: every bit that has both groups contributes.
- Values up to `10^9` need 30 bits; 32 covers them with room to spare.
- The per-bit product can be large, so fixed-width languages should accumulate in a wide integer even though the final answer is guaranteed to fit in 32 bits.
