Count pairs of indices `i < j` with `nums[i] == nums[j]`. The array is tiny (`n <= 100`, values at most 100), so the naive trap is not performance but careless counting: an $O(n^2)$ double loop is fine here, yet it is easy to count each pair twice by checking both orders, or to mishandle runs of duplicates. The reference solution avoids both issues by counting in one left-to-right pass.

## Approach

Keep a frequency table `cnt` of the values seen so far. For each element `x` at position `j`, every earlier occurrence `i < j` with `nums[i] == x` forms exactly one good pair with `j`, and there are `cnt[x]` of them. Add `cnt[x]` to the answer, then increment `cnt[x]` so the current element is available for later positions.

```text
ans = 0
cnt = empty counter
for x in nums:
    ans += cnt[x]
    cnt[x] += 1
return ans
```

The invariant is that at the start of each iteration `cnt[x]` equals the number of indices `i` before the current position with `nums[i] == x`. This holds initially (the table is empty) and is preserved because the only change is incrementing the current element after it has been counted. Each good pair `(i, j)` is counted exactly once, at the moment `j` is processed, using its unique earlier partner `i`. Equivalently, if a value occurs `k` times it contributes $\binom{k}{2}$ pairs, and the loop adds $0 + 1 + \dots + (k-1)$ for it.

## Complexity

- **Time:** $O(n)$ - one pass with constant-time counter operations.
- **Space:** $O(V)$ where `V` is the number of distinct values; under the constraints `V <= 100`, so effectively $O(1)$.

## Edge cases

- All values distinct, e.g. `[1,2,3]`: answer 0.
- All values equal, e.g. `[1,1,1,1]`: answer $n(n-1)/2 = 6$.
- `n = 1`: no pair exists, answer 0.
- Non-adjacent duplicates such as `[1,2,3,1,1,3]`: the pass counts them correctly (4).
- Values are positive and bounded, but a hash map or an array of size 101 both work; the reference uses a `Counter`.
