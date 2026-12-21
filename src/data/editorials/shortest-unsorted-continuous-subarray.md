Given `nums`, find the shortest contiguous subarray whose sorting makes the whole array non-decreasing, and return its length. With `n` up to $10^4$, checking every subarray and verifying it is $O(n^3)$ or worse; even the naive $O(n^2)$ scan is avoidable. The trap is to return `n` whenever the array is not already sorted - the unsorted region is usually much smaller.

## Approach

The reference sorts a copy and compares it with the original:

1. `arr = sorted(nums)`.
2. Move `l` right while `nums[l] == arr[l]`.
3. Move `r` left while `l <= r` and `nums[r] == arr[r]`.
4. Return `r - l + 1`, which is `0` when `l > r` (the array was already sorted).

```text
arr = sorted(nums)
l, r = 0, len(nums) - 1
while l <= r and nums[l] == arr[l]: l += 1
while l <= r and nums[r] == arr[r]: r -= 1
return r - l + 1
```

Why is this shortest? Positions outside `[l, r]` already hold their final values: the prefix `nums[0..l-1]` equals `arr[0..l-1]` and the suffix `nums[r+1..]` equals `arr[r+1..]`. Since `nums` and `arr` are the same multiset, the elements in `nums[l..r]` are exactly the elements in `arr[l..r]`, so sorting that range produces precisely `arr` - the whole array becomes sorted. For minimality, suppose sorting some subarray `[a, b]` would sort the array. The untouched prefix `nums[0..a-1]` is then part of the final sorted array, so it must be the `a` smallest elements in order, hence `nums[i] == arr[i]` for every `i < a`; symmetrically `nums[i] == arr[i]` for every `i > b`. Therefore every mismatching index lies inside `[a, b]`, so `[a, b]` contains `[l, r]` and has length at least `r - l + 1`.

The follow-up asks for $O(n)$: one can track the running maximum from the left and the running minimum from the right to find the same boundaries without sorting, but the reference's sorted-copy version is simpler and fast enough here.

## Complexity

- **Time:** $O(n \log n)$ - dominated by sorting the copy; the two scans are linear.
- **Space:** $O(n)$ for the sorted copy ($O(1)$ extra beyond it).

## Edge cases

- Already sorted (including all-equal arrays): both scans meet and the answer is `0`.
- Single element: `l` becomes `1 > r`, answer `0`.
- Strictly decreasing array: `l = 0`, `r = n - 1`, answer `n`.
- Duplicates: equality with the sorted copy is compared by value, so repeated elements behave correctly.
- Only the first and last elements are misplaced: both are caught and the range covers everything between them, which is genuinely required.
