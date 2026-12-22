Implement a function that takes an unsigned 32-bit integer `n` and returns the number of `1` bits in its binary representation - the Hamming weight. The parameter is typed as `int` in several languages (the Java reference takes `int`, the C++ one `uint32_t`), so the same bit pattern may be negative as a signed value; all bit operations must be understood on the 32-bit two's complement representation. The naive trap is a loop that shifts right while `n > 0`: for a value with the top bit set, a signed comparison stops immediately, or an arithmetic shift keeps the sign bit and loops forever. A second trap is converting to a binary string and counting characters, which allocates for no reason.

## The key observation

For any nonzero `n`, `n & (n - 1)` clears the lowest set bit. Subtracting 1 turns the lowest `1` into `0` and every `0` below it into `1`; AND-ing with the original keeps all bits above that position and clears the position itself (and the bits below, which are `0` in `n`). So each iteration removes exactly one set bit.

## Approach

Start with `ans = 0` and repeat while `n != 0`: replace `n` by `n & (n - 1)` and increment `ans`. The loop runs exactly once per set bit and terminates when every bit has been cleared. This is what the Python, C++ and Java references do; the Java version needs no special handling for negative `n` because Java defines two's complement wraparound, while the C++ reference takes `uint32_t` to avoid signed overflow in `n - 1`.

```text
ans = 0
while n != 0:
    n = n & (n - 1)
    ans = ans + 1
return ans
```

Correctness: after `t` iterations, `n` equals the input with its `t` lowest set bits cleared and `ans == t`. The claim is true initially. In the step, if `n != 0`, let `b` be its lowest set bit; `n - 1` has bit `b` cleared and all lower bits set, so `n & (n - 1)` differs from `n` only at bit `b`, which becomes `0`. Hence one more set bit is removed. When `n` reaches `0` no set bits remain, so `ans` is exactly the popcount of the input.

## Complexity

- **Time:** $O(k)$ where $k$ is the number of set bits - at most 32 iterations, so $O(1)$ for a fixed-width integer.
- **Space:** $O(1)$.

## Edge cases

- `n = 0`: the loop body never runs, returns `0`.
- `n = 1`: one iteration, returns `1`.
- A power of two such as `0x80000000`: returns `1`.
- All bits set (`0xFFFFFFFF`, or `-1` as a signed 32-bit int): returns `32`.
- Negative signed values: the bit pattern is what matters, so the answer is the popcount of the unsigned interpretation.
