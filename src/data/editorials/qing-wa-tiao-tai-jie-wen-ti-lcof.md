A frog climbs `n` steps, jumping 1 or 2 steps at a time; count the distinct ways to reach the top, modulo `10^9 + 7`. `n` is at most 100. The naive trap is recursive enumeration of every jump sequence - exponential - or assuming the answer is `2^(n-1)`, which over-counts jumps of 2 as two different orders. Also note `n = 0`: there is exactly one way (make no jump), not zero.

## Approach

Look at the last jump. Every valid sequence ends with a 1-step or a 2-step jump, and these two groups are disjoint and exhaustive:

`W(n) = W(n-1) + W(n-2)`, with `W(0) = 1` and `W(1) = 1`.

This is the Fibonacci recurrence shifted by one (`W(n) = F(n+1)`), so it is computed with two rolling values. Start `a = 1` (`W(0)`) and `b = 1` (`W(1)`); repeat `n` times: `a, b = b, (a + b) mod M`. Return `a`.

```text
a = 1; b = 1; M = 1000000007
repeat n times:
    a, b = b, (a + b) mod M
return a
```

The invariant after `t` iterations is `a = W(t) mod M`, `b = W(t+1) mod M`. It holds at `t = 0`, and an iteration maps `(W(t), W(t+1))` to `(W(t+1), W(t) + W(t+1)) = (W(t+1), W(t+2))`, reduced modulo `M`. After `n` iterations `a` is `W(n) mod M`. The recurrence itself is correct because a sequence for `n` steps, read backwards, is uniquely a sequence for `n-1` steps plus a final 1, or a sequence for `n-2` steps plus a final 2 - a bijection between those two sets and the sequences counted by `W(n)`.

## Complexity

- **Time:** `O(n)` - one constant-time iteration per step.
- **Space:** `O(1)` - two scalars.

## Edge cases

- `n = 0`: returns 1 - the empty sequence.
- `n = 1`: returns 1; `n = 2`: returns 2 (`1+1`, `2`).
- `n = 7`: returns 21, matching the example.
- The modulus matters long before `n = 100`: `W(100)` is about `5.7 * 10^20` and overflows 64-bit integers, while `a + b` after reduction fits even in 32 bits.
