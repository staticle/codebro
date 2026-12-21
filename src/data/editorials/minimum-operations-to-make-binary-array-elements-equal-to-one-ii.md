Flip all elements from any index `i` to the end; reach all ones. With `n <= 10^5`, the trap is simulating suffix flips literally - `O(n^2)` worst case - or searching over `2^n` flip subsets. The suffix structure means only the parity of flips started so far matters.

## Approach

Sweep left to right maintaining `v`, the parity of suffix flips already started. The current effective value is `nums[i] ^ v`. If it is 0, the suffix starting at `i` must be flipped: set `v ^= 1` and count. The array is never mutated - `v` represents all pending flips.

```text
ans = 0
v = 0
for x in nums:
    if (x ^ v) == 0:
        v ^= 1
        ans += 1
return ans
```

At index `i` the final value is `nums[i]` XOR the parity of flips started at positions `<= i`; flips started later do not affect it. The invariant is that `v` equals that parity for the prefix processed so far and that positions before `i` are already 1. If the effective value is 0, the parity must change, and the only flip that can change it without disturbing the settled prefix is one starting at `i` - so the greedy move is forced. If it is 1, starting a flip at `i` would break it and require a compensating flip, which is never better. Hence the greedy count is optimal. Equivalently, the answer is the number of adjacent changes when a virtual 1 is prepended: `[1, 0, 1, 1, 0, 1]` has four.

## Complexity

- **Time:** `O(n)` - one pass.
- **Space:** `O(1)`.

## Edge cases

- All ones: 0.
- All zeros: 1 - flip the whole array.
- `[1,0,0,0]`: 1 - flip from index 1.
- Single element: `[0]` returns 1, `[1]` returns 0.
- `[0,1,1,0,1]`: 4, as the effective value hits 0 four times.
- A flip at the last index is just flipping one element; it is counted like any other.
