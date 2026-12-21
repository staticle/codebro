Given `nums` of length `n`, build the array of length `2n` that is `nums` followed by itself: `ans[i] = nums[i]` and `ans[i + n] = nums[i]` for `0 <= i < n`. With `n <= 1000` there is no performance puzzle - the interesting part is doing it correctly in place, without looping over the array you are growing.

## Approach

- Python: `nums + nums` - the language builds a new list, so there is nothing to get wrong.
- Java: allocate `ans` of length `2n` and fill `ans[i] = nums[i % n]` for every `i` in `[0, 2n)`.
- C++: append the first `n` values to `nums` itself. The bound `n` is cached before the loop: writing `i < nums.size()` while pushing back would never terminate, since the vector grows by one on every iteration.

```text
n = length(nums)
for i = 0 to n - 1:
    nums.append(nums[i])
return nums
```

For the in-place version the invariant is: before iteration `i`, `nums[0 .. n-1]` still holds the original array and `nums[n .. n+i-1]` holds the copies of `nums[0 .. i-1]`. The loop reads index `i < n` and writes index `n + i`, and `n + i >= n > i`, so a read never sees a value that was already overwritten; each copy is an original element. After `n` iterations the length is `2n` and position `n + i` holds the original `nums[i]` for every `i`, which is exactly the required concatenation. The modulo variant is the same statement: `ans[i] = nums[i mod n]` equals `nums[i]` for `i < n` and `nums[i - n]` for `i >= n`.

## Complexity

- **Time:** `O(n)` - each output position is written once (the C++ `push_back` is amortized `O(1)`).
- **Space:** `O(n)` for the output; the C++ version reuses the input vector's storage instead of allocating a second array.

## Edge cases

- `n = 1`: the result is `[x, x]`.
- Repeated values: no deduplication - the output always has exactly `2n` entries.
- The in-place loop must cache the original length; a bound that reads the growing size never terminates.
- Values are at most 1000, so there is no overflow concern, and `n << 1` is safe for `n <= 1000`.
- Modulo indexing is only correct with the original `n`, never the doubled length.
