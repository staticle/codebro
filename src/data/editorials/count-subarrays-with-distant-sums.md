Count subarrays whose sum `S` satisfies `|S - goal| >= k`. With `n` up to `10^5` and negative entries allowed, enumerating all subarrays is `10^10` work - the naive trap. It is easier to count the complement: subarrays with `|S - goal| < k` correspond to pairs of prefix sums falling in a value window, a classic order-statistics problem.

## The key observation

Let `s[0] = 0` and `s[j] = nums[0] + ... + nums[j-1]`; the subarray `nums[i..j-1]` has sum `s[j] - s[i]`. Then

$|s[j] - s[i] - goal| < k \iff s[j] - goal - k < s[i] < s[j] - goal + k$

which for integers means `s[i]` lies in `[s[j] - goal - k + 1, s[j] - goal + k - 1]`. Processing `j` left to right, we need how many earlier prefix sums fall inside an interval - exactly what a Fenwick tree over compressed prefix values provides.

## Approach

- Compute the prefix sums `s` and their sorted distinct values.
- Start with `ans = n(n+1)/2`, the number of all subarrays.
- For each `v` in `s`, in order: query how many already-inserted values lie in `[v - goal - k + 1, v - goal + k - 1]`, subtract that from `ans`, then insert `v`.

```text
s = prefix sums of nums including s[0] = 0
st = sorted(s)
ans = n*(n+1)/2
bit = Fenwick tree over st
for v in s:
    a = v - goal - k + 1
    b = v - goal + k - 1
    l = lower_bound(st, a) + 1
    r = lower_bound(st, b + 1)
    if l <= r:
        ans -= bit.query(r) - bit.query(l - 1)
    bit.update(lower_bound(st, v) + 1, 1)
return ans
```

Each subarray is exactly one pair `i < j`, and when `j` is processed the tree holds exactly `s[0..j-1]`, so the interval query counts precisely the subarrays ending at `j` whose sum is within `k` of `goal`. Those are removed once from the total, leaving the distant ones. The bounds `l..r` are the compressed indices of values in `[a, b]`: `lower_bound(st, a)` is the first value `>= a` and `lower_bound(st, b+1)` is one past the last value `<= b`. Duplicate prefix sums are fine - they share one compressed index and the tree stores their multiplicity.

## Complexity

- **Time:** `O(n log n)` - one sort and one Fenwick operation pair per prefix sum.
- **Space:** `O(n)` for the prefix sums, their sorted copy and the tree.

## Edge cases

- `k = 0`: `|S - goal| >= 0` always holds, the window is empty (`a > b`) and the answer is all `n(n+1)/2` subarrays.
- Negative numbers: prefix sums are not monotone, so two pointers cannot replace the Fenwick tree.
- Repeated prefix sums (a zero-sum subarray): one compressed index, counted by multiplicity.
- `goal` far outside the sum range: nothing or everything is subtracted, handled by the bounds check.
- `n = 1`: the single subarray is counted once.
- Sums reach `10^14` in magnitude - use 64-bit arithmetic.
