Given a positive integer array, count the non-empty subarrays whose removal leaves a strictly increasing array (the empty array counts as strictly increasing). With `n` up to `10^5`, checking all `O(n^2)` subarrays - let alone rechecking the remainder each time - is too slow, and in the best case the answer is `n(n+1)/2`, which exceeds 32-bit range.

## The key observation

Let `i` be the last index of the longest strictly increasing prefix, and imagine keeping a suffix that starts at `j`. Removing `[l, r]` keeps `nums[0..l-1]` and `nums[r+1..]`, so it is valid exactly when the prefix is increasing (`l <= i+1`), the suffix is increasing (`r+1 = j` for some `j` whose suffix is increasing), and the junction is ordered (`nums[l-1] < nums[j]` when both sides are non-empty).

For a fixed `j`, let `i(j)` be the largest index with `nums[i] < nums[j]`. Then the valid starts are `l = 0..i(j)+1`, giving `i(j)+2` removals. As `j` moves left, `nums[j]` can only shrink the valid prefix, so `i` moves left monotonically: this is a two-pointer sweep.

## Approach

If the whole array is already increasing (`i == n-1`), every non-empty subarray is valid, so return `n(n+1)/2`. Otherwise initialize `ans = i + 2`: the kept suffix is empty (`j = n`), and every `l` from 0 to `i+1` works. Then walk `j` from `n-1` downward while `nums[j..]` stays increasing: shrink `i` while `nums[i] >= nums[j]`, add `i+2`, and stop if `nums[j-1] >= nums[j]` because the suffix can no longer extend left. The loop stops at `j = 0`, since that would mean removing an empty subarray; removing the entire array was already counted by the initial `ans`.

```text
i = 0
while i + 1 < n and nums[i] < nums[i+1]:
    i += 1
if i == n - 1:
    return n * (n + 1) // 2
ans = i + 2
j = n - 1
while j:
    while i >= 0 and nums[i] >= nums[j]:
        i -= 1
    ans += i + 2
    if nums[j-1] >= nums[j]:
        break
    j -= 1
return ans
```

Every removal counted for suffix start `j` has an increasing prefix (because `l <= i+1`), an increasing suffix (the loop only visits such `j`), and a correct junction (by the shrink condition), so it is incremovable. Conversely, take any incremovable removal `[l, r]`: its kept suffix starts at `j = r+1` and is increasing, so the loop reaches `j` before any descent stops it, and `l <= i(j)+1` because prefix and junction are increasing. It is therefore counted exactly once. The already-increasing case counts every non-empty subarray, all of which are valid.

## Complexity

- **Time:** `O(n)` - `i` only decreases and `j` only decreases.
- **Space:** `O(1)`.

## Edge cases

- `n == 1`: `i == n-1`, so the answer is 1.
- Already strictly increasing: `n(n+1)/2`; use 64-bit arithmetic.
- Equal adjacent values: not strictly increasing, so such descents are handled like any other.
- All equal, e.g. `[8,7,6,6]`: only removals leaving at most one element are valid, giving 3.
- Removing the entire array is always valid.
