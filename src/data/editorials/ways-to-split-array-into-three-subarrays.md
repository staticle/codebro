A split is good when the array is cut into three non-empty contiguous parts `left`, `mid`, `right` with `sum(left) <= sum(mid) <= sum(right)`, and we count good splits modulo $10^9 + 7$. Trying every pair of cut points is $O(n^2)$ - the naive trap for $n = 10^5$. Two properties rescue us: the entries are non-negative, so prefix sums never decrease, and for a fixed first cut the valid second cuts form a contiguous interval.

## The key observation

With prefix sums `s` (`s[i]` is the sum of the first `i+1` elements) and cuts after `i` and `j` where `i < j < n-1`:

- `left <= mid` means `s[i] <= s[j] - s[i]`, i.e. $s[j] \ge 2 s[i]$.
- `mid <= right` means `s[j] - s[i] <= s[n-1] - s[j]`, i.e. $2 s[j] \le s[n-1] + s[i]$, or $s[j] \le \lfloor (s[n-1] + s[i]) / 2 \rfloor$.

Both are threshold conditions on the non-decreasing array `s`, so each boundary is a `lower_bound`.

## Approach

- Build `s`.
- For every `i` from 0 to `n-3` (the left part is non-empty and two elements remain):
  - `j = lower_bound(s, 2*s[i], i+1, n-1)` - the first middle end satisfying `left <= mid`.
  - `k = lower_bound(s, floor((s[n-1]+s[i])/2) + 1, j, n-1)` - the first index that breaks `mid <= right`. The `+1` converts `<=` into a strict lower bound, and the floor is exact because $2s[j] \le T \iff s[j] \le \lfloor T/2 \rfloor$.
  - Add `k - j`: the valid middle ends are exactly `j, ..., k-1`.
- Both searches use the half-open range `[left, n-1)`: the middle must end at or before `n-2`. If a search finds nothing it returns `n-1`, which makes the contribution zero.

```text
s = prefix sums of nums
search(s, x, lo, hi):     # first index in [lo, hi) with s[idx] >= x, else hi
ans = 0
for i = 0 to n-3:
    j = search(s, 2*s[i], i+1, n-1)
    k = search(s, ((s[n-1] + s[i]) >> 1) + 1, j, n-1)
    ans = (ans + k - j) % MOD
return ans
```

For a fixed `i`, a middle end `j` is valid exactly when both inequalities hold. Since `s` is non-decreasing, the indices satisfying the lower threshold form a suffix and those satisfying the upper threshold form a prefix, so their intersection is the contiguous range `[j, k)` found by the two searches. Each good split has exactly one `i` - the end of its left part - and is counted once in that `i`'s contribution. The searches deliberately never consider index `n-1` as a middle end because the right part must stay non-empty.

## Complexity

- **Time:** $O(n \log n)$ - `n-2` iterations, each with two binary searches over `s`.
- **Space:** $O(n)$ for the prefix sums; the searches are iterative.

## Edge cases

- `[1,1,1]` gives 1; `[3,2,1]` gives 0.
- All zeros: every split satisfies `0 <= 0 <= 0`, so the answer is $\binom{n-1}{2}$ modulo; equal prefix values are handled fine by `lower_bound`.
- `n = 3`: exactly one candidate split, at `i = 0`, `j = 1`.
- A `j` must satisfy `j >= i+1`; the search starts there.
- Large sums: `s` reaches $10^9$ and `2*s[i]` up to $2 \cdot 10^9$, which still fits a signed 32-bit integer for the given limits; narrower arithmetic needs 64-bit.
