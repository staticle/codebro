Given a circular array, each position `i` independently lands on the index reached by moving `nums[i]` steps right when positive (or `abs(nums[i])` steps left when negative), and copies the value found there; a zero stays zero. With `n <= 100` and values in `[-100, 100]`, the trap is simulating the steps one at a time with wrap-around branches, and - in C++, Java or JavaScript - forgetting that a negative dividend makes `%` negative.

## Approach

Moving `x` steps right on a ring of `n` positions lands at `(i + x) mod n`, and moving `abs(x)` steps left is the same as moving `x` steps right when `x` is negative. One formula covers both signs: reduce `x` modulo `n` first to keep the magnitude below `n`, add `n` to force a non-negative value, then take `% n` again. Each result is `nums` at that index, computed independently - there is no dependency between entries.

```text
n = length(nums)
result = array of length n
for i, x in enumerate(nums):
    result[i] = nums[(i + x % n + n) % n]
return result
```

For each `i` the invariant is that `(i + x % n + n) % n` is the unique index in `[0, n)` congruent to `i + x` modulo `n`, which is exactly where `x` unit moves around the cycle end. Since `x` and `x % n` differ by a multiple of `n`, they reach the same position, and adding `n` before the final modulo only removes the sign of a negative remainder. The three branches of the statement - right, left, zero - are all the same congruence, with `x = 0` landing back on `i`, where `nums[i]` is 0.

## Complexity

- **Time:** `O(n)` - one modulo and one lookup per element.
- **Space:** `O(n)` for the result, `O(1)` extra.

## Edge cases

- `n = 1`: every index is 0, and any value lands on itself.
- `x = 0`: the index is unchanged and the copied value is 0.
- `x` a positive or negative multiple of `n`: lands on `i`.
- `abs(x) > n`: the inner modulo handles it.
- Negative `x` in a language with truncating modulo: the `+ n` step normalizes it.
