Each query asks for the `k < 2^maximumBit` that maximizes the XOR of the whole current array with `k`, and then the last element is removed, so the array shrinks by one every round. The naive trap is to redo the work per query: recompute the array XOR in `O(n)` and try every candidate `k` in `O(2^maximumBit)` - with `n` up to `10^5` that is far too slow. Two observations collapse it: the running XOR of the remaining prefix can be maintained incrementally, and the best `k` can be read off the XOR bit by bit instead of searched for.

## The key observation

Every `nums[i]` is below `2^maximumBit`, so the array XOR `xs` has no set bit at or above `maximumBit`. For a fixed `xs`, bit `b` of `xs XOR k` is `xs_b XOR k_b`. Choosing `k_b = 1` when `xs_b = 0` (and `0` otherwise) makes that bit `1` - the best it can be. Bits are independent, so this choice simultaneously maximizes every bit and yields `2^maximumBit - 1`, the largest value representable in the allowed range. In other words, the optimal `k` is the bitwise complement of `xs` masked to `maximumBit` bits.

Removing the last element `x` is equally cheap: XOR is its own inverse, so the new array XOR is simply `xs XOR x`.

## Approach

1. Compute `xs`, the XOR of all elements.
2. Walk the elements in reverse order, since each query removes the last remaining one.
3. Build `k` from the top bit down: for each bit `i` in `maximumBit - 1 .. 0`, set that bit of `k` when bit `i` of `xs` is `0`.
4. Append `k`, then update `xs = xs XOR x` to reflect the array with `x` removed.
5. Return the collected answers.

```text
xs = nums[0] xor ... xor nums[n-1]
ans = []
for x in reverse(nums):
    k = 0
    for i in maximumBit - 1 down to 0:
        if bit i of xs is 0:
            k |= 1 << i
    ans.append(k)
    xs ^= x
return ans
```

The invariant is that at the start of each iteration `xs` equals the XOR of exactly the elements not yet removed - true initially by construction, and preserved by `xs ^= x` because `a XOR a = 0`. Given that `xs`, the bit argument above shows the constructed `k` maximizes the expression, so each appended answer is correct for its query. The sorted order of `nums` plays no role; only the multiset XOR matters.

## Complexity

- **Time:** `O(n * maximumBit)` for the reference's explicit bit loop (at most 20 bits per element); replacing it with a masked complement makes it `O(n)`.
- **Space:** `O(1)` extra besides the `O(n)` output.

## Edge cases

- `n = 1`: one query, `k` is the complement of the single element.
- `maximumBit = 1`: `k` is `0` or `1`, depending on the parity bit of `xs`.
- All elements `0`: `xs = 0`, so `k = 2^maximumBit - 1` every time.
- Duplicate values: they cancel in pairs under XOR, handled automatically.
- Removing the last element happens *after* answering, so the final iteration answers with a one-element array and leaves `xs = 0` unused.
