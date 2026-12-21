Transform `nums1` of length `n` into `nums2` of length `n + 1` using ±1 on any element or appending a copy of any element. With `n <= 10^5` this is a single pass, but the trap is modeling the append: the appended copy is **not frozen** - after it lands it is an ordinary array element you can keep adjusting - and the value you append is a free choice made by timing the operation. Both mistakes change the cost.

## The key observation

Length grows only by appending, one element per operation, and nothing is ever removed, so exactly one append is required. For the chosen source position `i`, let `v` be the value of `nums1[i]` at append time: move it to `v`, append, then drive the original to `nums2[i]` and the copy to `t = nums2[n]`. That position costs `1 + |v - nums1[i]| + |v - nums2[i]| + |v - t|`, minimized over `v` by the median of the three values - which equals the pair gap plus the distance from `t` to the interval spanned by `nums1[i]` and `nums2[i]`.

## Approach

One pass, per the reference solution:

1. Initialize `ans = 1` for the append, `ok = false`, and `d = infinity`.
2. For each pair `(nums1[i], nums2[i])`: sort into `x >= y`, add `x - y` to `ans`, track `d` as the smallest distance from `t` to either endpoint, and set `ok` if `y <= t <= x`.
3. If no pair's interval contains `t`, add `d`; otherwise the append rides through for free.

```text
ans = 1
ok = false
d = infinity
for i in 0..n-1:
    x, y = max(nums1[i], nums2[i]), min(nums1[i], nums2[i])
    ans += x - y
    d = min(d, abs(x - t), abs(y - t))
    ok = ok or (y <= t <= x)
if not ok:
    ans += d
return ans
```

Correctness: every original position must end at its target, costing at least `|nums1[i] - nums2[i]|`, and the one append contributes exactly one more operation - that is the base. For the source position, the median choice of `v` achieves `max - min` of `{nums1[i], nums2[i], t}`: when `t` lies inside the pair's interval this equals the pair gap, so the extra is zero - walk through `t` on the way to the target and append at that moment; when `t` is outside, the extra is exactly the distance from `t` to the nearer endpoint, which is `min(|x - t|, |y - t|)`. Since `d` keeps the minimum over all positions and `ok` short-circuits it to zero whenever some interval contains `t`, the final addition is the best possible surcharge, and positions not chosen for the source cost only their gap.

## Complexity

- **Time:** `O(n)` - one pass with `O(1)` work per pair.
- **Space:** `O(1)` - four scalars.

## Edge cases

- `t` equals an endpoint: the interval test is inclusive, extra is `0`.
- Every interval lies strictly on one side of `t`: pay the nearest endpoint's distance.
- `n = 1`: one pair decides everything; the answer is `1 + |nums1[0] - nums2[0]|` plus any surcharge.
- The answer can reach about `10^10` (`n` gaps of `10^5`), so use 64-bit integers.
- The append is mandatory even when `nums1` already matches `nums2[:n]`.
