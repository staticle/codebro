Decide whether `nums` is a non-decreasing array rotated by some amount, possibly zero, with duplicates allowed. With `n <= 100` even checking every rotation is fast enough, but the clean `O(n)` characterization is a single count. The naive traps: comparing against the sorted array directly, which only accepts zero rotation; assuming strict increase; and forgetting the wrap-around pair `(nums[n-1], nums[0])`.

## Approach

Walk the array as a circle and count descents: indices `i` with `nums[i] > nums[(i+1) % n]`. The answer is whether the count is at most one.

```text
cnt = 0
for i in 0 .. n-1:
    if nums[i] > nums[(i + 1) mod n]:
        cnt += 1
return cnt <= 1
```

A sorted-and-rotated array is a non-decreasing sequence cut at one point and re-glued, so every adjacent pair is non-decreasing except possibly the cut - at most one descent. Conversely, with zero descents the array is non-decreasing, so it is sorted with zero rotation. With exactly one descent at `p`, both segments `nums[0..p]` and `nums[p+1..n-1]` are non-decreasing and the wrap pair is non-decreasing (`nums[n-1] <= nums[0]`, since it is not a descent); rotating left by `p+1` puts the second segment first and yields a non-decreasing array. Two or more descents cannot be repaired by any rotation, because a rotation only changes where the circle is cut, not the circular order.

## Complexity

- **Time:** $O(n)$ - one pass over the array.
- **Space:** $O(1)$ - a counter.

## Edge cases

- `n = 1`: the only pair compares the element with itself, count `0`, answer `true`.
- All equal: no descents, `true`.
- Already sorted without rotation: `true`.
- Two descents (`[2,1,3,4]` has `2>1` and the wrap `4>2`): `false`.
- Duplicates across the cut (`[1,1,2,1]`): only `2>1` is a descent, `true` - a rotation of `[1,1,1,2]`.
- Strictly descending (`[3,2,1]`): two descents, `false`.
