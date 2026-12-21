We start with `n` uncolored cells (`0`) and process queries that color one index each. After every query we must report how many adjacent pairs share the same color. With `n` and the number of queries both up to $10^5$, rescanning the whole array per query is $O(nq) = 10^{10}$ operations - far too slow. The observation that saves it: a single recoloring can only change the two pairs that touch that index, so the answer can be maintained incrementally instead of recomputed.

## Approach

Keep the color array `nums` and a running count `x` of adjacent equal pairs among colored cells. For a query `(i, c)`:

1. **Remove the old contributions.** If `i > 0` and `nums[i] > 0` and `nums[i-1] == nums[i]`, decrement `x`. Do the same for `i + 1`.
2. **Add the new contributions.** If `i > 0` and `nums[i-1] == c`, increment `x`. Do the same for `i + 1`.
3. Record `x` as this query's answer, then write `nums[i] = c`.

```text
nums = array of n zeros
x = 0
ans = []
for (i, c) in queries:
    if i > 0 and nums[i] > 0 and nums[i-1] == nums[i]: x -= 1
    if i < n-1 and nums[i] > 0 and nums[i+1] == nums[i]: x -= 1
    if i > 0 and nums[i-1] == c: x += 1
    if i < n-1 and nums[i+1] == c: x += 1
    ans.push(x)
    nums[i] = c
return ans
```

The `nums[i] > 0` guard on removal is the subtle part: two uncolored cells are both `0` and would compare equal, but a pair of uncolored cells is not a same-color pair. Since query colors are always at least 1, an equal pair involving a `0` can only be `0-0`, which `x` never counted - the guard makes the removal match exactly what was added earlier. For additions no guard is needed: `c >= 1`, so a neighbor equal to `c` is necessarily colored.

The invariant is that `x` equals the number of indices `j` with `nums[j] == nums[j+1]` and `nums[j] > 0` - equivalently, the number of adjacent same-color pairs. Recoloring `i` changes only the pairs `(i-1, i)` and `(i, i+1)`; the code subtracts each of those precisely when it was counted under the old color and adds it precisely when it holds under the new one. Every other pair is untouched, so the invariant is preserved, and the recorded value is the answer after the update. Recording before `nums[i] = c` is safe because the additions inspect only the neighbors, which are unchanged.

## Complexity

- **Time:** $O(n + q)$ - initialize the array once, then $O(1)$ per query.
- **Space:** $O(n + q)$ for the colors and the answers (the answers alone are $O(q)$).

## Edge cases

- `n = 1`: no neighbors exist, so every answer is 0.
- First or last index: only one neighbor is checked.
- Recoloring a cell to its current color: the subtraction and addition cancel.
- A neighbor still uncolored: it can never equal a positive color, so no false pair is counted.
- The same index queried repeatedly: each update is independent.
- Color `0` never appears as a query color, only as the initial uncolored state.
