You are given all `2^n` subset sums of an unknown length-`n` array, shuffled, and must return **any** array with exactly that multiset of subset sums. Elements can be **negative** (so `sums[i]` may be negative too), and `n <= 15`.

The naive trap is the classic nonnegative reconstruction: repeatedly take the smallest remaining sum as the next element and remove the sums it generates. That breaks with negative elements, because the smallest sum is no longer a single element. Brute-forcing assignments over a `+-10^4` value range is worse.

## The key observation

Shift every sum by `m = -min(sums)` to make them all nonnegative. The minimum subset sum is the sum of all negative elements, so `m` is the total absolute value of the negatives. After the shift, the multiset is exactly the subset sums of the array `b` obtained by replacing each negative element with its absolute value: a subset `T` of the original maps to "positives in `T`, negatives not in `T`", whose `b`-sum is `sum(T) + m`, and that map is a bijection.

So recover `b` (all nonnegative, easy), then choose signs. If `N` is a subset of `b` with `sum(N) = m`, flipping the signs of `N` maps each subset sum `s` to `s - m` (via the complement `T xor N`) - exactly the original multiset.

## Approach

- Shift and sort: `st = sorted(x + m)`, then remove one `0` (the empty sum).
- `ans[0] = st[0]`, the smallest element of `b`.
- For `i = 1..n-1`: enumerate the `2^(i-1)` masks over `ans[0..i-1]` whose bit `i-1` is set, remove one occurrence of each mask's sum from `st`, then append `st[0]`.
- Find the first mask whose sum over `ans` equals `m` and negate those entries.

```text
m = -min(sums)
st = sorted(x + m for x in sums)
remove one 0 from st
ans = [st[0]]
for i in 1..n-1:
    for mask in 0..2^i-1 with bit (i-1) set:
        s = sum of ans[k] for set bits k
        remove one occurrence of s from st
    ans.append(st[0])
for mask in 0..2^n-1:
    if sum of ans[k] for set bits k == m:
        negate ans[k] for set bits k
        break
return ans
```

Let `A_i` be the multiset of subset sums of `ans[0..i-1]` and `M` all subset sums of `b`. The masks removed at step `i` have sums exactly `A_(i-1) + b[i-1]`, and since `A_i = A_(i-1) + (A_(i-1) + b[i-1])`, the removals accumulate to `A_i` minus its single `0`. Hence `st = M - A_i` as a multiset. Every element of `b` is nonnegative, so any sum below `b[i]` is built solely from `ans[0..i-1]` and has been removed, while the subset `{b[i]}` keeps at least one copy of `b[i]` - so `st[0] = b[i]`. The final sign flip is exact by the complement argument.

## Complexity

- **Time:** `O(n * 2^n)` - sorting, `O(2^n)` removals each with a binary search, and the mask scans.
- **Space:** `O(2^n)` for the multiset, plus `O(n)` for the answer.

## Edge cases

- All zeros: `m = 0`, the first matching mask is the empty one, answer all zeros.
- All elements negative: `b` holds their absolute values and `m` is their total, so the full mask flips everything back.
- Duplicate sums (duplicate elements or a zero): fine, `st` is a multiset and one occurrence is removed per mask.
- `n = 1`: `sums = [0, a]`; the answer is `[a]`.
- The empty mask matching when `m = 0` flips nothing - still correct.
