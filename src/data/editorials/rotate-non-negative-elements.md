You are given an integer array `nums` and an integer `k`, and must cyclically rotate only the non-negative elements to the left by `k` positions while every negative element stays frozen at its original index. With `n` up to 10^5 and `k` up to 10^5, shifting the array one step at a time is too slow, and rotating the whole array would move the negatives. The reference solution separates the movable values from the fixed slots and uses an index formula instead of any shifting loop.

## The key observation

The non-negative elements form their own sequence of length `m`, and rotation permutes only that sequence among its own positions. A left rotation by `k` on a sequence of length `m` is a shift of `k mod m`, so `k` may be zero, tiny, or huge without changing the work.

## Approach

1. Collect the non-negative elements in order into a list `t` of length `m`.
2. Build the rotated result `d` by the inverse mapping: put `t[i]` at position `(i - k) mod m`.
3. Scan the original array left to right; every non-negative slot receives the next entry of `d` in order.
4. Return the modified array.

```text
t = [x for x in nums if x >= 0]
m = len(t)
d = [0] * m
for i, x in enumerate(t):
    d[(i - k) mod m] = x          # left rotation by k
j = 0
for i in range(len(nums)):
    if nums[i] >= 0:
        nums[i] = d[j]; j += 1
return nums
```

The inverse mapping is the whole trick: after a left rotation by `k`, the element originally at index `i` sits at index `(i - k) mod m`, so writing `d[(i - k) mod m] = t[i]` produces the rotated sequence directly. The map `i -> (i - k) mod m` is a bijection on `[0, m)`, so `d` is a permutation of `t` with every slot written exactly once. Because the write-back only touches positions that originally held non-negative values, the frozen slots keep their values untouched. `k` reduces modulo `m` automatically, and the reference's double mod `((i - k) % m + m) % m` additionally normalizes negative remainders for languages where `%` keeps the sign of the dividend. When `m = 0` the rotation loops never execute, so no modulo by zero occurs.

## Complexity

- **Time:** $O(n)$ - three linear passes over the array.
- **Space:** $O(n)$ for `t` and `d`; the original array is mutated in place.

## Edge cases

- `k = 0`: every element maps to its own position; the array is unchanged.
- `k >= m`: reduces via the modulo, so a huge rotation costs nothing extra.
- All elements negative: `m = 0`, nothing to rotate, array returned as-is.
- All elements non-negative: degenerates to a plain cyclic left rotation of the array.
- Zeros count as non-negative and participate in the rotation.
- A single non-negative element: rotation is the identity on it.