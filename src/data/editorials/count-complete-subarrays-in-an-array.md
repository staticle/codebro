The array has at most 1000 entries. A subarray is complete when it contains every distinct value that appears in the whole array, that is, when its distinct count equals the global distinct count $d$. Enumerating subarrays and recomputing distinct values from scratch costs $O(n^3)$ - roughly $5 \times 10^8$ set operations at $n = 1000$ - so the intended solution extends each subarray incrementally in $O(n^2)$.

## The key observation

Adding one element to a subarray can raise its distinct count by at most one, and it can never exceed $d$ because no value outside the whole array exists. So once a window starting at `i` is complete, every longer window with the same start is complete too. The reference still scans them all and increments the answer per window; breaking at the first complete window and adding the remaining count would count the same subarrays faster, but at $n = 1000$ the plain scan is already comfortably fast.

## Approach

1. Compute `cnt = len(set(nums))`.
2. For each left endpoint `i`, start an empty set `s`.
3. Extend the right endpoint `j` from `i` to `n - 1`, adding `nums[j]` to `s`.
4. Whenever `len(s) == cnt`, increment the answer.

```text
cnt = number of distinct values in nums
ans = 0
for i in 0 .. n-1:
    s = empty set
    for j in i .. n-1:
        s.add(nums[j])
        if len(s) == cnt:
            ans += 1
return ans
```

For a fixed `i`, the invariant after processing `j` is that `s` holds exactly the distinct values of `nums[i..j]`, and the answer includes every complete subarray that starts before `i` plus those starting at `i` with end at most `j`. Each subarray has a unique pair of endpoints, so nothing is counted twice, and every complete subarray is reached by its own start's scan.

## Complexity

- **Time:** `O(n²)` expected - $n$ starts each scanning up to $n$ extensions, with $O(1)$ expected set operations.
- **Space:** `O(n)` - the set holds at most $d$ distinct values.

## Edge cases

- All elements equal - $d = 1$, every subarray is complete: $n(n+1)/2$, which is 500500 at $n = 1000$.
- All distinct - $d = n$, only the full array is complete, so the answer is 1.
- Single element - one complete subarray.
- Duplicates far apart - the first complete window may start late; its extensions are still counted individually.
- Values up to 2000 - a boolean array could replace the set, but the set is simpler and equally fast.
- The answer at $n = 1000$ fits comfortably in a 32-bit integer.
