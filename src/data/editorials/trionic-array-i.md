An array is trionic if indices `0 < p < q < n - 1` split it into a strictly increasing head `nums[0..p]`, a strictly decreasing middle `nums[p..q]`, and a strictly increasing tail `nums[q..n-1]`. Return whether `nums` is trionic. With `n` up to `100` even a triple loop would pass, but the real trap is strictness: plateaus and equal endpoints slip through non-strict comparisons and turn a `false` into a `true`.

## The key observation

The turning points are forced. If the array is trionic with turning points `(p, q)`, the initial strictly increasing run must end exactly at `p` - the middle is strictly decreasing, so `nums[p] > nums[p + 1]` rules out the run continuing - and the strictly decreasing run from `p` must end exactly at `q`. A greedy scan therefore reproduces `(p, q)` when they exist and fails otherwise.

## Approach

- Walk `p` from `0` while `p < n - 2` and `nums[p] < nums[p + 1]`; `p` lands at the end of the first strictly increasing run, capped so room remains for `q < n - 1`.
- If `p == 0`, there is no increase at all: return `false`.
- From `q = p`, walk while `q < n - 1` and `nums[q] > nums[q + 1]`.
- If `q == p` (no decrease) or `q == n - 1` (the decrease ran to the end, leaving no increasing tail), return `false`.
- Walk the final strictly increasing run; return `true` exactly when it reaches `n - 1`.

```text
p = 0
while p < n - 2 and nums[p] < nums[p + 1]:
    p += 1
if p == 0:
    return false
q = p
while q < n - 1 and nums[q] > nums[q + 1]:
    q += 1
if q == p or q == n - 1:
    return false
while q < n - 1 and nums[q] < nums[q + 1]:
    q += 1
return q == n - 1
```

Both directions of the forced-anchor argument give correctness. If the scan succeeds, the three walked runs witness a valid split: `p >= 1` and `p < n - 2` guarantee `0 < p`, `q > p` and `q < n - 1` give `p < q < n - 1`, and every step was a strict inequality. Conversely, any genuine trionic split `(p, q)` is the only candidate, since the runs must stop exactly at `p` and `q` as argued above, so the scan follows the same path and its final check `q == n - 1` verifies the tail. Equal adjacent values stop every walk early and produce `false`, which is exactly the strictness requirement.

## Complexity

- **Time:** $O(n)$ - three forward walks, each index visited once.
- **Space:** $O(1)$.

## Edge cases

- Any plateau (`nums[i] == nums[i + 1]`) inside a run: the walk stops there and the answer is `false`.
- Strictly increasing array: the decrease never starts, `q == p`, `false`.
- Decreasing head: `p == 0`, `false`.
- `n = 3` such as `[1, 2, 1]`: `p` caps at `1`, the decrease reaches `n - 1`, `false` - no valid `(p, q)` exists.
- Last two elements equal: the tail walk stops at `n - 2`, `false`.
