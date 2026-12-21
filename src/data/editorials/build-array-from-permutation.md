Given a permutation of `0..n-1`, return `ans[i] = nums[nums[i]]`. The direct loop is already `O(n)` and is what every reference solution does - there is no algorithmic trap in the basic version. The interesting part is the follow-up: can it be done in `O(1)` extra space? The trap there is writing `ans` back into `nums` as you go, which corrupts the values later lookups need, since `nums[nums[i]]` may read an index you already overwrote.

## Approach

Allocate `ans` and fill it with a single indexed read per position.

```text
ans = new array of length(nums)
for i in 0..length(nums)-1:
    ans[i] = nums[nums[i]]
return ans
```

The permutation property is what makes the inner index valid: `0 <= nums[i] < n` for every `i`, so `nums[nums[i]]` never goes out of bounds. Distinctness also means each value is used exactly once, but the formula itself only needs the range guarantee.

For `O(1)` extra space, exploit `nums[i] < n` to pack two numbers into one: after `nums[i] += n * (nums[nums[i]] % n)` for every `i`, entry `i` holds `original[i] + n * ans[i]`. The `% n` recovers the original value even when `nums[nums[i]]` was already packed, because packing only adds multiples of `n`. A second pass `nums[i] //= n` leaves `ans` in place.

The reference computes each output independently from the input: position `i` reads `nums[i]` to get an index `j` and copies `nums[j]`. No entry of `nums` is modified, so there is no ordering dependency and the result equals the definition at every index. In the packed variant, the invariant after processing index `i` is that every entry `x` holds `original[x] + n * ans[x]` if it has been packed and `original[x]` otherwise; since `original[x] < n`, `nums[x] % n == original[x]` always, so every later lookup still sees original values, and the final division extracts exactly `ans[x]`.

## Complexity

- **Time:** `O(n)` - one or two passes.
- **Space:** `O(n)` for the output in the reference; `O(1)` extra in the packed variant.

## Edge cases

- `n = 1`, `nums = [0]`: returns `[0]`.
- Fixed points (`nums[i] == i`): the output equals the input at those positions.
- A single cycle `[1,2,0]`: output `[2,0,1]`.
- The packing trick requires `nums[i] < n` and a type wide enough for `n^2`; with `n <= 1000` this is comfortable, but it would overflow small integer types for large `n`.
