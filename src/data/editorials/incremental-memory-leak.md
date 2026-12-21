Two memory sticks start with `memory1` and `memory2` bits. At second `i`, starting from 1, the program allocates `i` bits from the stick with more available memory, or from the first stick on a tie. If neither stick has `i` bits, it crashes. We return the crash time and both remaining amounts. The values can be near $2^{31}-1$, so the naive concern is that simulation might run forever or need 64-bit counters. It does not: the total memory falls by $1+2+\cdots+i$ after `i` seconds, which bounds the number of iterations by roughly the square root of the initial total.

## Approach

Simulate the seconds directly. Before second `i`, the stick that will be charged is the one with the larger remaining memory, with the first stick winning ties. The loop condition can therefore be written as `i <= max(memory1, memory2)`: if the maximum is at least `i`, the chosen stick has at least `i` bits; if the maximum is smaller, both sticks are too small and the program must crash. Subtract `i` from the chosen stick, increment `i`, and repeat. When the loop ends, `i` is exactly the crash second and the two variables hold the remaining memory.

```text
i = 1
while i <= max(memory1, memory2):
    if memory1 >= memory2:
        memory1 -= i
    else:
        memory2 -= i
    i += 1

return [i, memory1, memory2]
```

The invariant is that at the start of each iteration, seconds `1` through `i-1` have been simulated exactly and the two variables are the correct remaining memory. The condition checks whether any stick can serve second `i`, and the branch selects the same stick the rules specify, so one more iteration preserves the invariant. On exit, neither stick can serve `i`, which is precisely the crash condition; the returned triple is therefore correct. The tie rule is respected by using `>=` for the first stick.

## Complexity

- **Time:** `O(sqrt(memory1 + memory2))` - after `t` seconds at least $t(t+1)/2$ bits have been consumed, so `t` is bounded by the square root of the initial total; for 32-bit inputs this is only about $6.5 \times 10^4$ iterations.
- **Space:** `O(1)` - only the second counter and the two memory values are stored.

## Edge cases

- Both sticks start at zero: the loop never runs and the result is `[1, 0, 0]`.
- One stick is zero: every allocation comes from the other until it is exhausted.
- Equal remaining memory: the first stick is charged, as required by the tie rule.
- A stick with exactly `i` bits: it is charged to zero, and the next iteration decides whether the other stick can continue.
- Very large starting values: the simulation still terminates quickly because the allocation size grows quadratically.
