A trionic subarray is a contiguous `nums[l..r]` with `l < p < q < r` where the array strictly increases to `p`, strictly decreases to `q`, and strictly increases to `r`. Maximize the sum of any trionic subarray; `n` is up to $10^5$, values lie in $[-10^9, 10^9]$, and at least one exists. Enumerating anchors is quadratic, and a Kadane pass ignores the up-down-up shape - the middle is compulsory.

## The key observation

The anchors are forced. `p` must be the end of a maximal strictly increasing run, since the required decrease forbids the run from continuing; `q` must be the end of the maximal strictly decreasing run from `p`, since an increasing tail cannot start mid-descent. Given `(p, q)`, the middle is compulsory and only the ends are optional: the best suffix of the first run and the best prefix of the last run, empty allowed.

## Approach

- Sweep for maximal strictly increasing runs; skip a run of length one, since the first segment needs `nums[p - 1]`.
- Let `p` be the peak and `s = nums[p - 1] + nums[p]`, and walk the maximal strictly decreasing run adding to `s`; skip the candidate if there was no descent, the array ended, or an equal value follows.
- Let `q` be the valley; add `nums[q + 1]`, guaranteed strictly greater.
- Right extension: walk the increasing run after `q + 1`, taking the best prefix sum with `mx` starting at `0` so empty is allowed; add it to `s`.
- Left extension: walk `j` from `p - 2` down to the run start with the same best-suffix trick; add it to `s`.
- Update `ans`, then set `i = q` to re-anchor: the next peak ends the increasing run that begins at the valley.

```text
ans = -infinity; i = 0
while i < n:
    l = i; i += 1
    while i < n and nums[i - 1] < nums[i]: i += 1
    if i == l + 1: continue
    p = i - 1
    s = nums[p - 1] + nums[p]
    while i < n and nums[i - 1] > nums[i]: s += nums[i]; i += 1
    if i == p + 1 or i == n or nums[i - 1] == nums[i]: continue
    q = i - 1
    s += nums[i]; i += 1
    mx = t = 0
    while i < n and nums[i - 1] < nums[i]:
        t += nums[i]; i += 1; mx = max(mx, t)
    s += mx
    mx = t = 0
    for j in range(p - 2, l - 1, -1):
        t += nums[j]; mx = max(mx, t)
    ans = max(ans, s + mx)
    i = q
```

Every trionic subarray has a unique forced anchor `(p, q)`, with `l` and `r` ranging over the first and last runs; the candidate takes the best optional slice of each, empty included, so it dominates every subarray sharing that anchor. The reset `i = q` guarantees the next anchor is scanned, since a peak between `q` and the next run end is impossible. Each maximal run is walked a constant number of times, so the sweep is linear.

## Complexity

- **Time:** $O(n)$ amortized - constant scans per index.
- **Space:** $O(1)$.

## Edge cases

- All-negative arrays: extension maxima start at `0`, so empty extensions are preferred.
- Plateau after the descent, or a descent reaching the array end: the candidate is skipped.
- Sums reach $10^{14}$: 64-bit accumulators are required.
- The guarantee means `ans` is never returned as negative infinity.
