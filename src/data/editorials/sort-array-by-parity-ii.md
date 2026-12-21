`nums` contains equal numbers of even and odd values, and we must return any permutation in which every even index holds an even value and every odd index holds an odd value. The follow-up asks for an in-place solution.

The naive approaches - building two lists and interleaving them, or sorting - are $O(n)$ but use extra space or reorder needlessly. A subtler trap is swapping an odd value at an even index with an arbitrary element: the partner must sit at an odd index and hold an even value, or the invariant breaks somewhere else.

## Approach

Two pointers, `i` over even indices and `j` over odd indices:

1. Visit even indices `i = 0, 2, 4, ...` in order.
2. If `nums[i]` is even, nothing to do.
3. If it is odd, advance `j` by 2 while `nums[j]` is odd, then swap `nums[i]` with `nums[j]`.

`j` never moves backward: an odd index already repaired holds an odd value and is skipped forever. Termination follows from counting: when `nums[i]` is odd, the even indices before `i` already hold even values, and the array has equally many evens and odds overall, so some odd index must still hold an even value - the scan finds it before leaving the array.

```text
j = 1
for i = 0, 2, 4, ..., n-2:
    if nums[i] is odd:
        while nums[j] is odd:
            j += 2
        swap(nums[i], nums[j])
return nums
```

Invariant: after processing even index `i`, every even index up to `i` holds an even value, and every odd index below `j` holds an odd value. Initially both hold vacuously. If `nums[i]` is even, the invariant extends to `i+2`. If it is odd, the scan stops at the first odd index holding an even value; the swap puts an even value at `i` and an odd value at `j`, and every position before `j` stays correct. At the end all even positions are even, and since the array contains exactly $n/2$ evens, the remaining odd positions are forced to hold odds.

## Complexity

- **Time:** $O(n)$ - the outer loop does $n/2$ iterations and `j` advances at most $n/2$ times in total.
- **Space:** $O(1)$ - the array is modified in place, as the follow-up asks.

## Edge cases

- `[2,3]`: already valid, returns `[2,3]`.
- `[4,2,5,7]`: returns `[4,5,2,7]`; other valid answers are accepted.
- `[3,2]`: the odd at index 0 swaps with the even at index 1, giving `[2,3]`.
- All odds on even indices and all evens on odd indices: every even index triggers a swap.
- `j` starts at 1 and only grows by 2, so it never leaves the array.
