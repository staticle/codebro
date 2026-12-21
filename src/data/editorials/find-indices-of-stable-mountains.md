Mountain `i` is stable when `i >= 1` and the mountain just before it is strictly taller than `threshold`; mountain 0 is never stable. With `n <= 100` there is nothing to optimize - the only traps are off-by-one ones: testing `height[i]` instead of `height[i-1]`, including index 0, or sorting the heights and forgetting that the question is about the previous element in the original order. For `height = [10,1,10,1,10]` and `threshold = 3` the stable mountains are 1 and 3, because the values before them are 10 and 10.

## Approach

- Walk `i` from 1 to `n-1`.
- Append `i` when `height[i - 1] > threshold`.
- Return the list; ascending order satisfies the "any order" requirement, so no sorting or set is needed.

```text
ans = []
for i in 1..len(height)-1:
    if height[i-1] > threshold:
        ans.append(i)
return ans
```

Every index `i >= 1` is tested against exactly the definition - its predecessor exists and is strictly greater than the threshold - and index 0 is never added because the loop starts at 1. Indices are independent, so one pass visits each mountain once and the output is exactly the stable set. Strictness matters: `height[i-1] == threshold` is not stable. A sorted multiset of heights would answer a different question entirely; positions, not values, define stability.

## Complexity

- **Time:** `O(n)` - one comparison per mountain.
- **Space:** `O(1)` beyond the output list.

## Edge cases

- `threshold` at least the maximum height: `[]`.
- All heights above `threshold`: every index from 1 onward, `[1, ..., n-1]`.
- `height[0] <= threshold`: index 1 is excluded even if later mountains qualify.
- `n = 2`: at most `[1]`.
- Height equal to the threshold: not stable, the comparison is strict.
- Order is free, but ascending is the natural output.
