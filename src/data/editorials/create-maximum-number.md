Pick `k` digits in total from two arrays, preserving the internal order of each, and maximize the resulting number. The arrays can hold 500 digits each, so the number of interleavings is astronomically large. There are two traps: merging the two full arrays greedily (the digits you must leave behind distort the choice), and greedily deciding how many digits to take from each array. The split must be tried: if `x` digits come from `nums1`, exactly `k - x` come from `nums2`.

## Approach

Three helpers, each a standard piece:

- `f(nums, t)` returns the maximum subsequence of `nums` of length `t`: run a monotonic stack with `remain = len(nums) - t` allowed deletions, popping while the top is smaller than the current digit and deletions remain. Push only while the stack has room; otherwise the current digit is discarded and one deletion is consumed.
- `compare(a, b, i, j)` decides which remaining suffix is lexicographically larger, continuing past equal digits. If `a` is exhausted first, `b` is larger; if `b` is exhausted, `a` is larger.
- `merge(a, b)` greedily takes the next digit from whichever suffix is larger. On ties it must look ahead: for `a = [6]` and `b = [6,0,4]` the first digits tie, but `[6,0,4]` beats `[6]`, so taking from `b` first is required.

```text
f(nums, t):
    stk, remain = [], len(nums) - t
    for x in nums:
        while stk and stk[-1] < x and remain > 0:
            stk.pop(); remain -= 1
        if len(stk) < t: stk.append(x)
        else: remain -= 1
    return stk

ans = [0] * k
for x in max(0, k - n) .. min(k, m):
    cand = merge(f(nums1, x), f(nums2, k - x))
    if cand > ans: ans = cand      # lexicographic array comparison
return ans
```

`f` produces the lexicographically largest length-`t` subsequence: an exchange argument on inversions shows that whenever a smaller digit sits before a larger one and a deletion is still available, removing the smaller digit cannot hurt, and the stack performs exactly those removals; the budget `n - t` is exactly the number of digits that must go. The merge is optimal because at each step the larger remaining suffix is the one that must supply the next digit - delaying it only puts a smaller digit first. Every valid answer is an interleaving of some `x`-subsequence of `nums1` and `(k-x)`-subsequence of `nums2`, each bounded above by `f`, so maximizing over all splits finds the global optimum.

## Complexity

- **Time:** `O(k^3)` worst case - at most `k + 1` splits, each doing `O(m + n)` extraction and an `O(k^2)` merge when equal digits force repeated suffix comparisons. The comparisons are short in practice, so it runs near-linearly on typical input.
- **Space:** `O(k)` for the subsequences and the merged candidate.

## Edge cases

- One array longer than `k`: `x` starts at `0`, so all digits can come from the other array.
- `k = m + n`: the only split is `x = m`, and no deletions are allowed.
- All digits zero: the answer is `k` zeros; lexicographic comparison handles it.
- Equal digits everywhere: the look-ahead comparison keeps the merge correct, and a first-digit-only comparison would fail on prefix cases like `[6]` vs `[6,0,4]`.
