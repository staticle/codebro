Start with an array of zeros. One call either increments a single element by 1, or doubles every element. Return the minimum number of calls to reach `nums`.

`nums` can hold $10^5$ values up to $10^9$, so simulating operations forward is hopeless - the search branches on every element at every step. The trick is to look at the binary representations and work backwards: doubling is a left shift, incrementing sets a bit.

## The key observation

Forward, an increment adds one to one element and a double shifts every element left by one bit. So in binary, each element's set bits can only be created by increments, and their relative positions are arranged by doubles. Two independent costs appear:

- **Increments:** every 1-bit in every number needs its own increment, at some moment. Doubling never changes the number of set bits. So at least $\sum_i \text{popcount}(nums[i])$ increments are needed, and doing exactly one per bit suffices.
- **Doubles:** the highest bit of the largest number `M` has to be shifted up to position $\lfloor \log_2 M \rfloor$, which requires that many doublings. The same doublings serve all elements, so exactly $\lfloor \log_2 M \rfloor$ are needed.

## Approach

1. Sum the set bits of every value (Python `bit_count`, C++ `__builtin_popcount`, JavaScript `v &= v - 1` in a loop).
2. Track the maximum value.
3. Add the number of doublings: keep halving the maximum until it is 1, counting steps (`bit_length - 1` in Python, `31 - __builtin_clz` in C++).

```text
increments = 0
M = 0
for v in nums:
    increments += popcount(v)
    M = max(M, v)
doubles = 0
while M > 1:
    M = M // 2
    doubles += 1
return increments + doubles
```

Both bounds are achievable simultaneously: process bit levels from the highest down - double, then increment every element that needs that bit. An element with `k` set bits receives `k` increments, and the largest number dictates the shifts, so the total matches the lower bound exactly. Hence the formula is optimal.

## Complexity

- **Time:** $O(n \log M)$ with the bit loops, or $O(n)$ using built-in popcount/bit-length.
- **Space:** $O(1)$ - two counters.

## Edge cases

- All zeros: `M = 0`, no bits, no doublings - returns 0.
- `[1]`: one increment, no doubles - returns 1.
- `[2]`: one increment and one double - returns 2.
- A single element equal to `v`: the answer is `popcount(v) + floor(log2 v)`, the number of steps in the standard binary construction.
- Mixed values: the largest value fixes the doubling count even if smaller values need fewer shifts.
- The sum fits in a 32-bit signed integer per the constraints.
