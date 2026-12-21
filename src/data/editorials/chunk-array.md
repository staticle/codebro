We need to split `arr` into consecutive subarrays of length `size`, with the last one possibly shorter, without using lodash's `_.chunk`. The constraints that matter: `size` is between 1 and `arr.length + 1` (so it may exceed the array), and `arr` may be empty. The naive traps are mutating the input with repeated `splice`/`shift` - which is both destructive and $O(n^2)$ - and assuming every chunk has exactly `size` elements when the final one usually does not.

## Approach

Walk the array with an index that advances by `size` each iteration and `slice` out each window:

```text
ans = []
n = length(arr)
for i = 0; i < n; i += size:
    ans.push(arr.slice(i, i + size))
return ans
```

`slice` clamps its end argument to the array length and returns a new array, so the last chunk is naturally shorter when `size` does not divide `n`, and the input is never modified. When `size > n`, the loop runs once and copies everything; when `arr` is empty, the loop body never runs and `ans` stays `[]`.

The chunks are exactly the intervals $[k \cdot \text{size}, \min((k+1)\cdot \text{size}, n))$ for $k = 0, 1, \dots$: they are disjoint, consecutive, and their union is $[0, n)$ by construction. `slice` returns the elements of `arr` in that interval, in order, so concatenating the chunks reproduces `arr` exactly, and each chunk except possibly the last has length `size`. The number of chunks is $\lceil n / \text{size} \rceil$.

## Complexity

- **Time:** $O(n)$ - each element is copied into a chunk exactly once by `slice`.
- **Space:** $O(n)$ for the returned structure (the elements themselves are shared by reference, not deep-copied).

## Edge cases

- Empty array: returns `[]` for any `size`.
- `size = 1`: one singleton chunk per element.
- `size = n`: a single chunk holding the whole array.
- `size = n + 1`: also a single chunk - the allowed maximum.
- `size` not dividing `n`: the final chunk is shorter.
- Elements that are objects or arrays: copied by reference, so chunks share them with the input.
- Input untouched - no `splice`, `pop` or `shift`.
