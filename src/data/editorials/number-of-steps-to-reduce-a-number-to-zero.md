Given a non-negative integer, repeatedly halve it when it is even and subtract one when it is odd, counting operations until it reaches zero. With `num <= 10^6` the simulation is tiny; the interesting part is doing it cleanly. The naive trap is dividing with floating point - or forgetting that zero needs no steps at all, so the loop must run while the value is non-zero rather than do-while.

## Approach

Simulate the process exactly, using bit operations. `num & 1` is 1 exactly when `num` is odd, and `num >> 1` is integer division by two for non-negative values. Each iteration performs the required operation and increments the counter. The loop is guaranteed to terminate because both branches strictly decrease a positive `num`: subtracting one from an odd number makes it even (or zero), and shifting halves it.

```text
steps = 0
while num != 0:
    if num is odd:
        num -= 1
    else:
        num >>= 1
    steps += 1
return steps
```

Invariant: at the start of each iteration, `num` is the value obtained after exactly `steps` operations. Initially `num` is the input and `steps` is zero. Each branch applies precisely the operation the rules mandate - subtract one for odd, halve for even - and bumps `steps`, restoring the invariant. When the loop exits, `num` is zero, so `steps` is the number of operations needed to reduce the input to zero. Since the process is deterministic, this is the unique answer.

## Complexity

- **Time:** $O(\log \text{num})$ - every odd step is followed by a halving, so there are at most about twice the bit length of `num` iterations.
- **Space:** $O(1)$.

## Edge cases

- `num = 0`: the loop never runs, return 0.
- `num = 1`: one subtraction.
- Powers of two: exactly one step per bit, e.g. 8 takes 4 steps.
- All ones in binary: every bit needs a subtraction plus a halving.
- `num = 10^6`: well within the loop bound.
