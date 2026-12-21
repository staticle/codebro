For every split index `i` from `0` to `n`, the division score is the number of zeros in `nums[0:i]` plus the number of ones in `nums[i:n]`. We must return all indices achieving the maximum. With `n` up to `10^5`, recomputing each score from scratch is the naive trap - it is `O(n^2)`. The key observation is that consecutive scores differ by a single element, so one sweep computes all `n + 1` of them.

## The key observation

Moving the split from `i` to `i + 1` moves `nums[i]` from the right part to the left part. If it is a `0`, the left zero count grows by one and the right one count is unchanged - the score rises by one. If it is a `1`, the right one count drops by one - the score falls by one. So `score(i + 1) = score(i) + 1` when `nums[i] == 0` and `score(i + 1) = score(i) - 1` when `nums[i] == 1`.

## Approach

Initialize `l0 = 0`, `r1 = total ones`, so the score at `i = 0` is `r1`; record it as the running maximum with `ans = [0]`. Then for `i = 1..n`, take `x = nums[i-1]`, update `l0 += x ^ 1` (one for a zero) and `r1 -= x` (drop a one), compute `t = l0 + r1`, and compare it with the maximum: equal appends `i`, strictly greater resets the list to `[i]` and the maximum to `t`.

```text
l0 = 0
r1 = sum(nums)
best = r1
ans = [0]
for i, x in enumerate(nums, start=1):
    l0 += 1 - x
    r1 -= x
    t = l0 + r1
    if t == best: ans.append(i)
    elif t > best: best = t; ans = [i]
return ans
```

The invariant is that after processing `x = nums[i-1]`, `l0` equals the zeros in `nums[0:i]` and `r1` equals the ones in `nums[i:n]`, hence `t` is exactly `score(i)`. This holds by induction from the base case `i = 0`. The list `ans` always contains exactly the indices attaining the largest score seen so far: a tie is appended, a strict improvement discards every earlier index because none can match the new maximum. After the sweep it therefore holds all global maximizers, in increasing order.

## Complexity

- **Time:** `O(n)` - a single pass, with `O(1)` work per element.
- **Space:** `O(1)` auxiliary beyond the output list.

## Edge cases

- All zeros `[0,0,0]`: the score increases at every step, so only `n` survives.
- All ones `[1,1]`: the score decreases, so only `0` survives.
- Ties, as in `[0,0,1,0]`: both `2` and `4` are kept.
- `n = 1`: both boundaries are evaluated; `[0]` gives `[1]` and `[1]` gives `[0]`.
- Empty left or right parts at `i = 0` and `i = n` are handled by the initialization and the final iteration.
