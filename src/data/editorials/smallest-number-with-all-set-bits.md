Given `n` up to 1000, return the smallest `x >= n` whose binary representation contains only set bits. Checking candidates upward with a bit trick works at this size, but it hides the structure - and the trap is an off-by-one when `n` itself already has all bits set.

## The key observation

Numbers whose binary is all ones are exactly `2^b - 1` for `b >= 0`. This family is strictly increasing in `b`, so the answer is `2^b - 1` for the smallest `b` with `2^b - 1 >= n`.

## Approach

- Start with `x = 1`, representing `2^0`.
- While `x - 1 < n`, double `x`.
- Return `x - 1`.

```text
x = 1
while x - 1 < n:
    x = x << 1
return x - 1
```

At the start of every iteration `x = 2^b` and `2^b - 1 < n`, so no all-ones number with `b` bits reaches `n`. The loop stops at the first `b` with `2^b - 1 >= n`; every smaller all-ones number is below `n` by the loop condition, and every all-ones number is of this form. Hence `x - 1` is the minimum valid value, and it has exactly `b` set bits. Termination is guaranteed because `2^b` grows without bound.

## Complexity

- **Time:** `O(log n)` - at most about ten doublings at the limit.
- **Space:** `O(1)`.

## Edge cases

- `n = 1`: the loop does not run and returns `1`.
- `n` already all ones (`3`, `7`, ...): the condition `x - 1 < n` is false at the matching `b`, so `n` itself is returned.
- `n = 2`: `3`.
- `n = 1000`: the first all-ones number above it is `1023`.
- Powers of two always round up to the next all-ones number.
