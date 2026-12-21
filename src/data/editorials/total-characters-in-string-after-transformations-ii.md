Now each letter `i` expands into the next `nums[i]` consecutive letters (wrapping around `z`), and `t` can be $10^9$. The string length grows exponentially, so there are two traps: simulating the string, and simulating `t` steps, which is $10^9 \cdot 26$ work even with the count-vector recurrence. What saves us is that one step is a linear map on 26 counts, and linear maps can be exponentiated.

## The key observation

Represent the state as a row vector `v` of 26 counts. One transformation sends `v` to `v * M`, where `M[i][(i + p) % 26] = 1` for every `p` from 1 to `nums[i]`: letter `i` contributes one copy to each of its produced letters. Because matrix multiplication is associative, `t` steps give `v * M^t`, and `M^t` can be computed by binary exponentiation with only $O(\log t)$ matrix multiplications.

## Approach

Count the letters of `s`, build `M` as above, raise it to the `t`-th power (identity accumulator, square on every bit, multiply when the bit is set), multiply the count vector by the result, and sum the entries modulo $10^9+7$.

```text
M = 26 x 26 zero matrix
for i in 0..25:
    for p in 1..nums[i]:
        M[i][(i + p) % 26] = 1

P = identity 26 x 26
while t > 0:
    if t is odd: P = P * M
    M = M * M
    t = t // 2

v = [count of each letter in s]
w = v * P
return sum(w) mod
```

The invariant of the exponentiation is that `P * M^rem` equals the original matrix raised to the original exponent, where `rem` is the remaining power: initially `P` is the identity, and each iteration either absorbs one factor of `M` (odd bit) or doubles the exponent of `M` while halving the remaining power (always). Hence the loop ends with `P = M^t`. For the vector part, `v_1 = v_0 * M` by the definition of the matrix, and by induction `v_t = v_0 * M^t`; the sum of the final counts is exactly the length of the expanded string, since every character is counted once.

## Complexity

- **Time:** `O(26^3 log t + n)` - each matrix multiplication is $26^3$ and there are $O(\log t)$ of them.
- **Space:** `O(26^2)` for the matrices.

## Edge cases

- `nums[i] = 25`: letter `i` produces every other letter, so its row has 25 ones.
- `t = 1`: a single matrix-vector product.
- All characters identical: the count vector starts with one non-zero entry.
- `t = 0` would return the identity and the original length, which the exponentiation handles even though the constraints start at 1.
- Entries grow fast; reduce modulo in every multiplication.
