A subarray is consistent when the bitwise AND of its elements equals its minimum. With `n <= 100` there are only about five thousand subarrays, so we can afford to look at every one; the trap is recomputing AND and minimum from scratch, which gives $O(n^3)$. Both quantities can be maintained in constant time while extending a subarray to the right, which brings the enumeration down to $O(n^2)$.

## Approach

Fix the left endpoint `i` and grow the right endpoint `j`. Maintain `a`, the AND of `nums[i..j]`, and `m`, its minimum, initialized to `nums[i]`. Each extension updates `a &= nums[j]` and `m = min(m, nums[j])`, and contributes one to the answer when `a == m`.

```text
ans = 0
for i in 0 .. n-1:
    a = nums[i]
    m = nums[i]
    for j in i .. n-1:
        a = a & nums[j]
        m = min(m, nums[j])
        if a == m: ans += 1
return ans
```

Every subarray has exactly one pair `(i, j)`, so it is examined exactly once. The maintained values are correct by induction on `j`: the AND and minimum of `nums[i..j]` are obtained from those of `nums[i..j-1]` by adding `nums[j]`. Hence the counter increments exactly for consistent subarrays.

Note that both `a` and `m` are non-increasing as `j` grows, but they drop at different moments, so a two-pointer shortcut cannot skip the right end - the full quadratic scan is the intended solution at this size.

## Complexity

- **Time:** `O(n^2)` - every subarray is processed in constant time.
- **Space:** `O(1)` auxiliary.

## Edge cases

- A single element is always consistent (`x & x = x`), so the answer is at least `n`.
- Zeros: including a zero forces both the AND and the minimum to 0, which makes the subarray consistent.
- Repeated equal values: each subarray is still counted once.
- `n = 1`: the answer is 1.
