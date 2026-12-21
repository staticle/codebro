Return an array where `ans[i]` is the number of set bits in `i`, for every `i` from `0` to `n`, with `n` up to $10^5$. Counting the bits of each number independently is $O(n \log n)$, and the follow-up explicitly asks for a linear single pass; built-in popcount is disallowed.

## Approach

Use dynamic programming on the least significant bit. For `i >= 1`, shifting right drops the last bit:

$$i = (i \gg 1)\cdot 2 + (i \mathbin{\&} 1)$$

So the binary representation of `i` is the representation of `i >> 1` followed by the bit `i & 1`, which gives:

$$ans[i] = ans[i \gg 1] + (i \mathbin{\&} 1)$$

Since `i >> 1 < i`, the value is already computed when filling left to right from the base `ans[0] = 0`.

```text
ans = array of n + 1 zeros
for i from 1 to n:
    ans[i] = ans[i >> 1] + (i & 1)
return ans
```

An equivalent recurrence clears the lowest set bit instead: `ans[i] = ans[i & (i - 1)] + 1`, also used in the reference set. The shift form is the one the DP references use.

Correctness follows by induction on `i`. For `i = 0` the answer is `0`. For `i > 0`, the last bit of `i` is `i & 1` and the remaining bits are exactly `i >> 1`; by induction `ans[i >> 1]` is its popcount, and adding the last bit gives the popcount of `i`. Linear time because each entry is filled with constant work.

## Complexity

- **Time:** `O(n)` - one constant-time step per number.
- **Space:** `O(n)` - the output array; `O(1)` extra.

## Edge cases

- `n = 0`: returns `[0]`.
- `n = 1`: returns `[0, 1]`.
- Powers of two: exactly one set bit.
- No built-in popcount is used, matching the problem's restriction.
