Find the longest contiguous subarray in which every pair of elements differs by at most `limit`. Testing all pairs is the naive trap; the observation that matters is that the largest pairwise difference in a set is always `max - min`, so a whole window is valid or not based on two numbers. With `n` up to `10^5`, the remaining work is maintaining those two numbers while the window slides.

## The key observation

For any set of numbers, $\max |x - y|$ over pairs is attained by the minimum and maximum, so a subarray is valid exactly when `max - min <= limit`. Validity is monotone under shrinking: removing elements from a valid window keeps it valid, and adding elements to an invalid window cannot repair it. That monotonicity lets the left end of the window only move forward.

## Approach

Slide a window `[j, i]` and keep its elements in an ordered multiset (`multiset` in C++, a counting `TreeMap` in Java; the Python reference uses a count map plus the list of distinct keys).

1. Insert `nums[i]`.
2. While `max - min > limit`, remove one copy of `nums[j]` and increment `j`. When the last copy of a value disappears, the value leaves the ordered structure.
3. The window is valid now, so update `ans = max(ans, i - j + 1)`.

```text
window = empty multiset
j = 0
ans = 0
for i in 0 .. n - 1:
    window.insert(nums[i])
    while window.max() - window.min() > limit:
        window.remove_one(nums[j])
        j += 1
    ans = max(ans, i - j + 1)
return ans
```

After the loop, `[j, i]` is valid, and it is the longest valid window ending at `i`: any longer one would start at some `j' < j`, and it was invalid when it was shrunk - a superset of an invalid window is still invalid. Every subarray ends at some `i`, so the maximum over all `i` is the global answer. The multiset holds exactly the window's elements, so its extremes are the window's maximum and minimum.

## Complexity

- **Time:** `O(n log n)` with an ordered multiset - each element is inserted and removed once, each operation logarithmic. The Python reference's scan over distinct keys is `O(n * d)` in the worst case, where `d` is the number of distinct values.
- **Space:** `O(n)` for the window structure.

## Edge cases

- `limit = 0`: the answer is the longest run of equal values.
- A single element: 1.
- All elements equal: `n`.
- Strictly increasing or decreasing input: the window still spans as many elements as the limit allows.
- Repeated values: removing one copy must keep the value while another copy remains; the count map handles that.
- Values near `10^9`: the difference still fits a signed 32-bit integer.
