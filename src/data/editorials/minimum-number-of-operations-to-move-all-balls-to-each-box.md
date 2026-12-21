Every box holds at most one ball, and a ball moves one box per operation, so gathering all balls at box `i` costs exactly the sum of `|i - j|` over occupied boxes `j`. That formula invites the naive solution - for each of the `n` boxes, scan all boxes and sum distances - which is `O(n^2)` and, with `n <= 2000`, passes but throws away the input's only structure. The key is that the answers for adjacent boxes differ in a predictable way.

## The key observation

Move the target from box `i-1` to box `i`. Every ball strictly left of `i` is now one box farther away, so its distance grows by exactly one; there is nothing else in the left part. Hence, if `cnt` is the number of balls in boxes `0..i-1`, the cost of gathering all left balls at `i` is the cost at `i-1` plus `cnt`:

`left[i] = left[i-1] + cnt`, where `cnt` grows by `boxes[i-1] == '1'`.

The mirror argument gives `right[i] = right[i+1] + cnt'` scanning from the right, counting balls in boxes `i+1..n-1`. A ball on the left and a ball on the right never interact - each moves independently toward `i` - so the answer is `left[i] + right[i]`.

## Approach

Build two arrays. `left[0] = 0`; for `i` from 1 to `n-1`, first add the ball at `i-1` to `cnt`, then set `left[i] = left[i-1] + cnt`. `right[n-1] = 0`; for `i` from `n-2` down to 0, add the ball at `i+1` to a fresh `cnt`, then set `right[i] = right[i+1] + cnt`. Return the elementwise sum. No per-box scan is ever needed: each ball contributes to the running count once per direction.

```text
left = [0] * n; cnt = 0
for i = 1 to n-1:
    cnt += (boxes[i-1] == '1')
    left[i] = left[i-1] + cnt
right = [0] * n; cnt = 0
for i = n-2 down to 0:
    cnt += (boxes[i+1] == '1')
    right[i] = right[i+1] + cnt
return [left[i] + right[i] for i in 0..n-1]
```

The invariant is `left[i] = sum over balls j < i of (i - j)`. It holds vacuously at `i = 0`. Assume it for `i-1`: shifting the target one box right adds one to the distance of every already-counted ball, and the ball at `i-1` (if any) is newly counted at distance one - together exactly `cnt =` the number of balls in `0..i-1`, which is what the update adds. The right pass is the same argument with the direction reversed. Since the total operations is the sum over balls of their travel distance, and left and right balls travel independently, `left[i] + right[i]` is the minimum.

## Complexity

- **Time:** `O(n)` - two linear passes plus a linear combine.
- **Space:** `O(n)` for the two auxiliary arrays (the output array is separate).

## Edge cases

- No balls at all (`"000"`): every entry is 0.
- A single box: the answer is `[0]`.
- All boxes full: the left pass grows by `i` each step, producing the quadratic costs of gathering at the middle.
- One ball at box 0: `answer[i] = i`, coming entirely from the left pass.
- Balls only to the right of a box: its `left` value is 0 and the right pass carries the whole cost.
