Each index of `nums` may be used at most once, and using it replaces `nums[i]` by any integer in `[nums[i] - k, nums[i] + k]`. The beauty of the array is the length of the longest subsequence of equal elements, and we want the maximum achievable beauty. Enumerating assignments is exponential; the useful reformulation is that index `i` can join a group of equal values `v` exactly when `v` lies in its interval `[nums[i] - k, nums[i] + k]`.

## The key observation

For a fixed target value `v`, all elements whose interval contains `v` can be set to `v` at the same time - the operations are independent and each index is used once - and no other element can become `v`. So the best beauty for target `v` is the number of intervals covering `v`, and the answer is the maximum coverage over all `v`. This is a classic interval stabbing count, solved with a difference array over the value axis.

## Approach

- Let `m = max(nums) + 2k + 2` - large enough to hold the end marker of every interval.
- For each `x` in `nums`: `d[x] += 1` and `d[x + 2k + 1] -= 1`. The interval is `[x - k, x + k]`, but shifting every interval by `k` is harmless, so it is counted as `[x, x + 2k]`.
- Sweep `d` left to right, accumulating a running sum `s`, and track `ans = max(ans, s)`.

```text
m = max(nums) + 2 * k + 2
d = array of m zeros
for x in nums:
    d[x] += 1
    d[x + 2 * k + 1] -= 1
ans = 0
s = 0
for v from 0 to m - 1:
    s += d[v]
    ans = max(ans, s)
return ans
```

The running sum at `v` equals the number of intervals containing `v`, because each interval contributes `+1` at its start and `-1` just past its end. Every achievable equal subsequence has some common value `v`, and each of its elements originally had an interval containing `v`, so its length is at most the coverage at `v`. Conversely, all elements covering `v` can be assigned `v`, giving a subsequence of exactly that length. Maximizing coverage therefore maximizes beauty.

## Complexity

- **Time:** $O(m)$ where $m = \max(nums) + 2k + 2$, bounded by $3 \cdot 10^5 + 2$; building the array costs $O(n)$.
- **Space:** $O(m)$ for the difference array. The alternative is sorting plus a two-pointer window, $O(n \log n)$ time and $O(1)$ extra space.

## Edge cases

- `k = 0`: no value can change, so the answer is the maximum frequency in `nums`.
- All elements equal: the answer is `n`.
- `n = 1`: the answer is `1`.
- `nums[i] = 0`: the interval starts at `d[0]`, which is why the array begins at 0.
- Large `k`: every interval overlaps and the answer is `n`.
- Duplicate values: each copy adds its own `+1`, which is correct - they are distinct indices.
