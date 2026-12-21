Given an array of distinct integers sorted in ascending order, return the smallest index `i` with `arr[i] == i`, or `-1` if there is none. A linear scan is the obvious solution - the problem itself calls it straightforward and asks for better. The trap in the binary-search follow-up is returning as soon as `arr[mid] == mid`: that finds some fixed point, not necessarily the smallest, and misses the left boundary.

## The key observation

Because the array is strictly increasing, the function \(g(i) = arr[i] - i\) is non-decreasing: `arr[i+1] >= arr[i] + 1` implies `g(i+1) >= g(i)`. A fixed point is a zero of `g`, so the zeros form a contiguous block, and the smallest fixed point is the first index where `g(i) >= 0`, provided `g` is exactly zero there.

## Approach

1. Binary search for the leftmost index where `arr[mid] >= mid` (`g(mid) >= 0`), compacting the range to the midpoint when true and to the right half otherwise.
2. When the range collapses to one index, check `arr[left] == left` and return it, or `-1`.

```text
left = 0, right = n - 1
while left < right:
    mid = (left + right) >> 1
    if arr[mid] >= mid:
        right = mid
    else:
        left = mid + 1
return left if arr[left] == left else -1
```

The predicate `arr[i] >= i` is monotone because `g` is non-decreasing, so the binary search lands on its first true index `l`. If `g(l) = 0`, then `l` is a fixed point and every earlier index has `g < 0`, so it is the smallest. If `g(l) > 0`, then no zero exists: earlier indices have `g < 0` by minimality of `l`, and later indices have `g >= g(l) > 0`. Hence checking the single boundary index is sufficient - the search never needs to look at any other candidate.

## Complexity

- **Time:** \(O(\log n)\) - the range halves on every iteration.
- **Space:** \(O(1)\) - two indices.

## Edge cases

- `arr[0] == 0`: returns `0`.
- All elements negative: `g` is negative everywhere, returns `-1`.
- Single element: `[0]` returns `0`, while `[1]` and `[-1]` return `-1`.
- Multiple fixed points, e.g. `[0,1]`: the boundary search still returns the first one, `0`.
- `g(l) > 0` at the boundary: returns `-1` even though `arr[l] >= l`.
