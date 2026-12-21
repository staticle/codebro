Starting from a candidate `x`, one operation nudges both `x` and `num` by 1 - in either direction, independently. After at most `t` operations we want `x == num`, and we want the largest `x` that can manage it. With `num, t <= 50` one could simulate, but the answer has a closed form.

## The key observation

Track the difference `d = x - num`. An operation changes `d` by `-2` (move them toward each other), `2` (apart) or `0` (both the same direction). To end with `d = 0`, the difference must shrink by at most `2` per operation, so `x - num <= 2t` - equivalently `x <= num + 2t`.

## Approach

Return `num + 2*t`. The bound above says nothing larger is achievable, and this value is: from `x = num + 2t`, repeat `t` times "decrease x by 1, increase num by 1", after which both equal the original `num + t`.

```text
return num + 2 * t
```

Upper bound: after `k <= t` operations, `d` has decreased by at most `2k <= 2t`, so reaching 0 requires `x - num <= 2t`. Moving both numbers in the same direction leaves `d` unchanged and only wastes an operation, so optimal play always moves them toward each other. Construction: the `t` operations above leave `x = num + 2t - t` and `num = num + t`, which are equal. Hence `num + 2t` is achievable and no larger value is, so it is the maximum.

## Complexity

- **Time:** $O(1)$.
- **Space:** $O(1)$.

## Edge cases

- `t = 0`: returns `num`.
- `num = 1, t = 50`: returns `101`.
- Only values with the same parity as `num` can ever equal it; `num + 2t` always has that parity.
- The small constraints make overflow impossible.
