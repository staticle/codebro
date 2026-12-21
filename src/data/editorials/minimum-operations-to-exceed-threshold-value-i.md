Each operation removes one occurrence of the current minimum; return how many operations are needed before every element is at least `k`. The array is small, so sorting and simulating would pass - but the trap is to actually do it, or to imagine that elements are merged or transformed (as in the harder variant). Here a removed element simply disappears.

## The key observation

While any element is below `k`, the minimum is below `k`, so an operation necessarily removes an element below `k`; elements at least `k` are never removed before every small one is gone. Conversely, once all elements below `k` have been removed, every remaining element is at least `k`. Hence the answer is exactly the number of elements below `k` - no simulation needed.

## Approach

- Scan `nums` once and count values `x < k`.
- Return the count.

```text
ans = 0
for x in nums:
    if x < k: ans += 1
return ans
```

Every element below `k` must be removed (it cannot grow to `k` on its own), and each operation removes exactly one element, so at least that many operations are required. The greedy "always remove the minimum" removes exactly those elements and nothing else, so exactly that many suffice. The count is therefore both a lower bound and an achievable upper bound, and the actual values never matter beyond the comparison with `k`.

## Complexity

- **Time:** `O(n)` - one pass.
- **Space:** `O(1)`.

## Edge cases

- `k = 1`: every element is at least 1, answer `0`.
- All elements below `k` except one: the answer is `n - 1`.
- Elements equal to `k`: never removed, since only `< k` counts.
- Duplicates below `k`: each occurrence costs one operation.
- `n = 1`: the guaranteed element at least `k` means the answer is `0`.
