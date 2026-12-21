Given a 0/1 array of up to 10^5 elements, `x_i` is the value of the prefix `nums[0..i]` read as a binary number, and we return a boolean array saying whether each `x_i` is divisible by 5. The naive trap is to build each `x_i` as an integer: after a few dozen bits it overflows every fixed-width type, and even with big integers the repeated `x = 2x + bit` costs `O(n)` per step, `O(n^2)` overall.

## The key observation

Divisibility by 5 depends only on the remainder. Appending a bit `b` computes `x' = 2x + b`, and modular arithmetic commutes with that: `x' mod 5 = (2 * (x mod 5) + b) mod 5`. The remainder always lies in `0..4`, so it fits in a byte no matter how long the prefix grows.

## Approach

- Keep a single remainder `r`, starting at 0.
- For each bit `b`, update `r = (r * 2 + b) % 5`.
- Append `r == 0` to the answer.

```text
r = 0
answer = []

for b in nums:
    r = (r * 2 + b) % 5
    answer.append(r == 0)

return answer
```

Each step does one shift, one add and one modulo on a value below 5, so the cost is constant per bit.

Invariant after processing the first `i + 1` bits: `r = x_i mod 5`. Initially `r = 0`, the value of the empty prefix. If `r = x_i mod 5`, then the next prefix is `x_{i+1} = 2 x_i + b`, so `r' = (2r + b) mod 5 = x_{i+1} mod 5`, restoring the invariant. Since an integer is divisible by 5 exactly when its remainder is 0, each appended boolean is correct.

## Complexity

- **Time:** `O(n)` - one constant-time step per bit.
- **Space:** `O(1)` working space, plus `O(n)` for the returned array.

## Edge cases

- Leading zeros: the value stays 0, so every prefix is reported divisible.
- `[0]`: returns `[true]`.
- `[1]`: returns `[false]`.
- `[1,0,1]`: the prefixes are 1, 2, 5, so the result is `[false, false, true]`.
- All ones: 1, 3, 7, 15, ... are never divisible by 5.
- 10^5 bits: no overflow, because only the remainder is stored.
