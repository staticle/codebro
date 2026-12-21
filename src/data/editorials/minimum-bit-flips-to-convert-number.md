Flipping a bit of `start` toggles exactly that bit of its binary representation, and leading zeros count as flippable positions. Find the fewest flips that turn `start` into `goal`. The naive trap is to simulate sequences: re-flipping a bit that already matches can never help, so the only real question is which bits differ.

## Approach

Compute `d = start ^ goal`. XOR yields a 1 exactly where the two numbers differ, so `d` marks every bit that must change and no bit that must not. Flipping each marked bit once realizes the conversion, so the answer is the number of set bits in `d`. The reference is simply `(start ^ goal).bit_count()`; without a built-in popcount the same count comes from clearing the lowest set bit repeatedly.

```text
d = start ^ goal
ans = 0
while d != 0:
    d = d & (d - 1)   # clear the lowest set bit
    ans += 1
return ans
```

Each flip changes exactly one bit, so at least one flip is needed per differing bit, and flipping each differing bit once is a valid sequence of that length. The loop maintains that `ans + popcount(d)` equals the original popcount: `d & (d - 1)` removes exactly the lowest set bit, so every iteration consumes one set bit and increments `ans` by one. When `d` reaches 0, `ans` is the popcount of the XOR.

## Complexity

- **Time:** `O(1)` with a hardware popcount, `O(log max(start, goal))` for the loop - at most 30 iterations since both operands are below `2^30`.
- **Space:** `O(1)`.

## Edge cases

- `start == goal`: the XOR is 0, so the answer is 0.
- Both zero: 0.
- One operand zero: the answer is the popcount of the other.
- `start = 10` (`1010`) and `goal = 7` (`0111`): XOR is `1101`, answer 3.
- Leading zeros: positions above the highest set bit are 0 in both numbers, so they never contribute.
