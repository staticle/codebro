Given `nums`, `target` and `start`, return the smallest `|i - start|` over all indices `i` with `nums[i] == target`. The array is unsorted and the target may occur many times, so the only reliable information is a full scan; the guarantee that the target exists removes the "not found" case. The naive traps are searching outward from `start` with two pointers and mishandling the array boundaries, or assuming the target appears once and returning the first match.

## Approach

The reference keeps a running best over every occurrence:

1. Initialize `ans` to the array length, an upper bound since every distance is at most `n - 1`.
2. For each index `i` and value `x`, if `x == target`, set `ans = min(ans, abs(i - start))`.
3. Return `ans`.

The Python version expresses the same idea as a generator: `min(abs(i - start) for i, x in enumerate(nums) if x == target)`. No sorting or binary search applies - the array is not ordered.

```text
ans = len(nums)
for i = 0 to len(nums) - 1:
    if nums[i] == target:
        ans = min(ans, abs(i - start))
return ans
```

The loop visits every index, so every occurrence of the target contributes its distance to the minimum and no non-occurrence does. The minimum of a finite set is attained by one of its elements, so the returned value is exactly $\min\{|i - start| : nums[i] = target\}$. Since the target is guaranteed to be present, at least one occurrence updates `ans` and the initial upper bound never survives.

## Complexity

- **Time:** $O(n)$ - one pass over the array.
- **Space:** $O(1)$.

## Edge cases

- Target at `start`: distance 0.
- Every element equals the target: 0.
- A single element (necessarily the target): 0.
- Target only at the far left or far right: the distance is the offset from `start`.
- Repeated targets on both sides: the closer side wins.
- `start` at either boundary: handled by the same absolute difference.
