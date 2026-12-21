Counting set bits looks like a 32-step job: test each position with a mask. The reference does better by iterating once per set bit. The trick is `n & (n - 1)`, which clears the lowest set bit of `n` and leaves everything else untouched.

## The key observation

Subtracting one from a binary number flips its lowest set bit from `1` to `0` and turns every bit below it from `0` to `1`. ANDing that with the original keeps only the bits that were unchanged - the prefix above the lowest set bit - so the lowest set bit and its new trail of ones disappear. Nothing else changes. Therefore each application removes exactly one set bit.

## Approach

Loop while `n` is nonzero, applying `n &= n - 1` and incrementing a counter. The loop runs once per set bit, so it terminates at zero after exactly the Hamming weight iterations.

```text
ans = 0
while n != 0:
    n = n & (n - 1)
    ans += 1
return ans
```

The invariant is that `ans` equals the number of set bits removed so far and `n` is the original word with those bits cleared. Each iteration removes exactly one, so when `n` reaches zero all set bits have been counted and `ans` is the answer. Termination is immediate: the popcount strictly decreases each time. In unsigned arithmetic `0 - 1` wraps to all ones, and `0 & all-ones` is `0`, so the zero case is safe even without the loop guard.

## Complexity

- **Time:** `O(k)` where `k` is the number of set bits, at most 32 - `O(1)` for a fixed-width integer, and faster than a 32-step scan when the word is sparse.
- **Space:** `O(1)`.

## Edge cases

- `n = 0`: the loop does not run; returns `0` (outside the stated constraints but handled naturally).
- Powers of two: exactly one set bit; returns `1`.
- `n = 2^31 - 1`: all 31 low bits set; returns `31`.
- The follow-up (many calls): use a byte lookup table or the hardware popcount instruction.
