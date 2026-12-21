We need the smallest number of positive integers, each ending in digit `k`, whose sum is `num` - or `-1`. With repetitions allowed, a greedy that grabs the largest such integer is wrong: it can leave an unusable remainder even when a solution exists. The right view is arithmetic: if there are `i` summands, each is `10q + k`, so their sum is `10Q + i*k`. Hence `num - i*k` must be a nonnegative multiple of 10, and the answer is the smallest `i` for which that holds.

## Approach

Handle `num == 0` first: the empty set sums to 0, so the answer is 0. Otherwise try `i = 1, 2, ...` and return the first `i` with `num - i*k >= 0` and `(num - i*k) % 10 == 0`; if none exists up to `i = num`, return -1. The loop only needs to reach `num`, because `i*k <= num` is necessary and `k >= 0`.

```text
if num == 0: return 0
for i = 1 .. num:
    t = num - k * i
    if t >= 0 and t % 10 == 0:
        return i
return -1
```

The condition is necessary: `i` numbers ending in `k` sum to `10Q + i*k`, so `num - i*k` is the nonnegative multiple `10Q`. It is sufficient for `k >= 1`: take `i-1` copies of `k` and one copy of `k + t`; every summand ends in `k` and the total is `(i-1)k + k + t = i*k + t = num`. For `k = 0`, every summand is a positive multiple of 10, so `num` must be a multiple of 10, and then `i = 1` (the single number `num`) is returned first; if `num` is not a multiple of 10, no `i` can satisfy the test. Since the loop returns the first feasible `i`, it is the minimum size.

## Complexity

- **Time:** $O(num)$ worst case; the residues of `i*k` repeat with period at most 10, so in practice a handful of iterations decide the answer.
- **Space:** $O(1)$.

## Edge cases

- `num = 0`: 0 (empty set), regardless of `k`.
- `k = 0`: possible only when `num` is a multiple of 10, using the single number `num`.
- `k > num`: -1, since even one summand is too large.
- `num % 10 == k`: answer 1 (the number `num` itself).
- `num = 37, k = 2`: -1 - the residues `2i mod 10` never reach 7.
- `num = 58, k = 9`: 2, since `58 - 18 = 40`.
