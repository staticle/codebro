Find indices `i < j < k` with `nums[i] < nums[j] < nums[k]`, for an array of up to $5\cdot10^5$ integers, ideally in `O(n)` time and `O(1)` space. Naive attempts fail for different reasons: a triple loop is cubic, an all-pairs scan is quadratic, and sorting destroys the index order that the problem depends on. Keeping only the minimum seen so far is also not enough - after a smaller first element appears, you still need the smallest possible middle.

## Approach

Track two values, `mi` and `mid`. `mi` is the smallest element seen so far, and `mid` is the smallest possible second element of an increasing pair seen so far. For each `num`:

- If `num > mid`, a triplet exists: the pair that produced `mid` lies entirely before `num`, and its second element is smaller.
- Else if `num <= mi`, `num` is a better first element: set `mi = num`.
- Else (`mi < num <= mid`), the pair `(mi, num)` is increasing and has a smaller middle than before: set `mid = num`.

```text
mi = mid = INF
for num in nums:
    if num > mid:
        return true
    if num <= mi:
        mi = num
    else:
        mid = num
return false
```

The invariant after each prefix is that `mid` is the minimum second element over all increasing pairs in the prefix. Initially there is no pair. If `num <= mi`, `mid` came from an earlier pair and is untouched, while `mi` improves. If `mi < num <= mid`, then `mi` occurred earlier, so `(mi, num)` is a valid pair and `mid` decreases. If `num > mid`, some pair `(i, j)` with `j` before `num` has `nums[j] = mid < num`, so `(i, j, k)` is a triplet.

Soundness is immediate: `true` is returned only when an actual pair precedes `num`. Completeness: if some triplet `(i, j, k)` exists, then when `nums[k]` is processed, `mid <= nums[j] < nums[k]` because `mid` is the minimum second element over all pairs in the prefix and `(i, j)` is one of them - so the algorithm would already have returned `true`.

## Complexity

- **Time:** `O(n)` - one pass, constant work per element.
- **Space:** `O(1)` - two tracked values.

## Edge cases

- Fewer than three elements: returns `false`.
- Strictly increasing: returns `true` at the third element.
- Strictly decreasing: returns `false`.
- Duplicates such as `[1,1,1,1]`: `false`, since the inequalities are strict.
- Negative values: handled identically, with `INF` initialized above any input.
- `[2,1,5,0,4,6]`: `mid` is lowered to `4` before `6` arrives, so it returns `true`.
