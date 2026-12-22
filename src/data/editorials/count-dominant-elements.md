Count the elements that are at least the average of their immediate neighbors. Endpoints have a single neighbor, and a lone element has none and counts as dominant. The array is tiny, so the only real traps are floating-point averages and forgetting the no-neighbor case; compare with cross-multiplication instead.

## Approach

For each index, collect the neighbors that exist into a sum `s` and a count `cnt`, then test `nums[i] * cnt >= s` (or `cnt == 0`, which is dominant by definition). The multiplication form avoids division and any rounding.

```text
ans = 0
for i in 0..n-1:
    s = 0, cnt = 0
    if i > 0:
        s += nums[i-1]
        cnt += 1
    if i < n-1:
        s += nums[i+1]
        cnt += 1
    if cnt == 0 or nums[i] * cnt >= s:
        ans += 1
return ans
```

The invariant is that `s` is the sum of exactly the existing immediate neighbors and `cnt` is their number. When `cnt > 0`, the average is `s / cnt`, and since `cnt` is positive, `nums[i] >= s / cnt` is equivalent to `nums[i] * cnt >= s`; when `cnt == 0` there is nothing to compare against and the element is dominant. Endpoints simply contribute their one neighbor, so the same loop covers every case.

## Complexity

- **Time:** `O(n)` - one constant-time check per element.
- **Space:** `O(1)` extra.

## Edge cases

- `[7]`: no neighbors, answer `1`.
- Two elements, e.g. `[1, 2]`: the larger one is dominant (answer `1`); equal pairs `[4, 4]` are both dominant (answer `2`).
- Ties count, because the condition is `>=`, e.g. the middle `4` in `[6, 4, 2]`.
- All values equal: every element is dominant, since each one equals its neighbors' average.
- Cross-multiplication avoids `0/0` and floating-point comparisons.
- Values are positive, so no sign surprises in the inequality.
