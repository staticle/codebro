Build a strictly increasing array of `n` positive integers whose AND is `x`, minimizing the last element. With `n` up to $10^8$, constructing the array element by element - or binary searching the last value and checking feasibility - is too slow unless feasibility is `O(1)`. The key is to characterize the valid values completely.

## The key observation

If the AND of all elements is `x`, then every element contains every bit of `x` - each element is a supermask of `x`. Conversely, if every element is a supermask and `x` itself appears in the array, the AND is exactly `x`.

The supermasks of `x` in increasing order are obtained by writing the binary representation of a counter into the zero-bit positions of `x`: index 0 is `x` itself, index 1 fills the lowest zero bit with 1, index 2 fills it with 0 and the next one with 1, and so on. The array of the first `n` supermasks is strictly increasing and contains `x` as its first element, so it is valid. Any valid array has its `t`-th element at least the `t`-th supermask, by induction on `t` (strict monotonicity plus the supermask property). Hence the answer is the supermask with index `n - 1`.

## Approach

Start from `ans = x` and `k = n - 1`. Scan bit positions `0..30`; whenever `x` has a zero there, place the lowest bit of `k` in that position and shift `k` right. After the loop, the remaining high bits of `k` go above bit 30: `ans |= k << 31`. The bound 31 is safe because `x <= 10^8 < 2^27`, so all bits of `x` are below 31 and the shift never collides with them.

```text
k = n - 1
ans = x
for i in 0..30:
    if bit i of x is 0:
        ans |= (k & 1) << i
        k >>= 1
ans |= k << 31
return ans
```

Why the enumeration is sorted: for two counters `a < b`, look at their highest differing bit; the corresponding zero-bit position of `x` gets 0 for `a` and 1 for `b`, while all higher filled positions agree. So the supermask for `a` is smaller. The mapping is also a bijection between counters and supermasks (read the zero-bit positions as a binary number), which gives both the lower bound for any valid array and the matching construction.

## Complexity

- **Time:** `O(1)` - 31 fixed iterations (equivalently `O(log n + log x)` bit work).
- **Space:** `O(1)`.

## Edge cases

- `n = 1`: `k = 0`, the answer is `x`.
- `x` with all low bits set, e.g. `x = 7, n = 2`: the fill starts at bit 3, answer `15`.
- `x = 4, n = 3`: counters 0, 1, 2 fill bits 0 and 1, giving supermasks `4, 5, 6`; answer `6`.
- Large `n` and `x`: the result can exceed 32 bits (about $2^{54}$ at the limits), so the references return `long long` / `long`; `n` itself is shifted above bit 30.
