The operation always deletes the first two elements and scores their sum, and every operation must share the same score. Since there is no choice about which elements to delete, the process is completely forced: the first operation fixes the score, and after that each step either matches it or the process stops. With `n <= 100` this is a simple linear scan. The trap is to reach for dynamic programming or to try skipping a mismatching pair - neither applies, because the next two elements are always the ones deleted.

## Approach

- The first pair is always deleted first, so the required score is `s = nums[0] + nums[1]`.
- Walk the array in steps of two: positions `0, 2, 4, ...`.
- At each step, if a full pair remains and its sum is `s`, count an operation; otherwise stop - the array would now start with a pair of a different score, and no later operation can fix that.
- Return the count.

```text
s = nums[0] + nums[1]
ans = 0
for i = 0, 2, 4, ... while i < n:
    if i + 1 == n or nums[i] + nums[i + 1] != s:
        break
    ans += 1
return ans
```

After `k` operations the remaining array is exactly `nums[2k:]`, because each operation removes the current first two elements. The loop's invariant is that the first `k` pairs each summed to `s`; operation `k + 1` is possible if and only if at least two elements remain and the next pair sums to `s`, which is exactly the loop condition. Once it fails, every subsequent pair is still that same failing pair (nothing else is ever removed before it), so stopping is correct and the count is maximal. The first pair trivially matches, so the answer is at least one whenever `n >= 2`.

## Complexity

- **Time:** `O(n)` - one pass over the array.
- **Space:** `O(1)`.

## Edge cases

- `n == 2`: the single pair always counts, answer `1`.
- Odd `n`: the last element is left over and never forms a pair.
- A mismatch on the second pair stops the count at `1`, even if later pairs would have summed to `s`.
- All pairs share the same sum: the answer is `n // 2`.
- Equal elements: the score is twice that value and every pair of equal values matches.
