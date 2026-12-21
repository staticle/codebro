Replace elements with arbitrary integers so the array becomes `n` distinct values with `max - min == n - 1` - that is, a permutation of `n` consecutive integers. Each replacement costs one operation, so the goal is to keep as many existing elements as possible. `n` reaches `10^5` and values `10^9`. The naive traps: treating duplicates as keepable (the final array must be unique, so only one copy of a value can stay), and trying every possible interval `[x, x+n-1]` instead of only windows anchored at an existing value.

## The key observation

Any continuous array is exactly the set `{x, x+1, ..., x+n-1}` for some `x`. Fix that window: every distinct value of `nums` inside it can stay, and every other position is replaced, costing `n - count`. So the task is to maximize the number of distinct `nums` values in a window of width `n`.

## Approach

1. Sort `nums` and dedupe in place to `m` unique values.
2. For each left index `i`, binary search for the first index `j` with `nums[j] > nums[i] + n - 1`. The window starting at `nums[i]` holds `j - i` distinct values.
3. `ans = min(ans, n - (j - i))`.

```text
n = len(nums)
sort nums
m = 1
for i in 1 .. n - 1:
    if nums[i] != nums[m - 1]:
        nums[m] = nums[i]
        m += 1
ans = n
for i in 0 .. m - 1:
    j = first index in [i, m) with nums[j] > nums[i] + n - 1
    ans = min(ans, n - (j - i))
return ans
```

Deduping does not change which values can stay, since each value occupies only one final slot. For a window starting at `v = nums[i]`, `j - i` is exactly the number of distinct values in `[v, v+n-1]`, and `n` minus that is achievable by filling the remaining slots with the missing integers of the window. It remains to justify checking only anchored windows: take an optimal window `[x, x+n-1]` with count `c > 0` and let `v` be its smallest contained value. Since `v >= x`, the shifted window `[v, v+n-1]` still contains every value the original did, so its count is at least `c`. If `c = 0` the answer is `n` anyway. Hence some optimal window starts at an existing value, and the loop covers all of them.

## Complexity

- **Time:** `O(n log n)` for sorting plus `O(m log m)` for the searches - `O(n)` total with a two-pointer instead.
- **Space:** `O(1)` beyond the input, since the dedupe is in place.

## Edge cases

- `n = 1`: a single element is already continuous, answer 0.
- Already continuous, like `[4,2,5,3]`: 0.
- All duplicates, like `[7,7,7]`: one unique value, so 2 operations.
- Values near `10^9`: `nums[i] + n - 1` needs 64-bit arithmetic.
- Duplicates inside the window: counted once, which is why deduping first is required.
- Widely spaced values, like `[1,10,100,1000]`: each window keeps one value, so 3 operations.
