Same problem as the easy version - longest subarray whose sum is divisible by `k`, or becomes so after one negation - but `n` reaches `10^5` while `k` stays at most 3000. Re-running the linear divisible-subarray scan for every possible negated element costs `O(n^2)` and is far too slow. The small `k` is the lever: there are only `k` possible remainders.

## The key observation

Work with prefix remainders `p[t] = (nums[0] + ... + nums[t-1]) mod k`. A subarray `[l, r]` (inclusive) with negated index `m` has sum `p[r+1] - p[l] - 2 * nums[m]`, so it is valid exactly when `p[l] == (p[r+1] - 2 * a_m) mod k`, where `a_m = nums[m] mod k`. For a fixed right end `r`, we want the smallest `l` for which such an `m` with `l <= m <= r` exists. Sweep `r` left to right and maintain `best[t]`: the smallest `l` over all pairs `(l, m)` discovered so far with `m <= r`, `l <= m`, and `(p[l] + 2 * a_m) mod k == t`. Then the best subarray ending at `r` has length `r + 1 - best[p[r+1]]`.

## Approach

Only a remainder's first occurrence `first[q]` can be the best `l`, so sort the present remainders by `first[q]` into `order`. For each possible value `a`, keep a pointer into `order` and, at index `i` with `a = nums[i] mod k`, consume every `q` whose `first[q] <= i`: pair it with `m = i` and relax `best[(q + 2a) mod k]` with `first[q]`. Each `q` is consumed at most once per `a`, so this costs `O(k^2)` overall. Initialize `best[q] = first[q]` to cover subarrays that need no negation, then query `best[p[i+1]]` at every `i`.

```text
p[0] = 0
for i in 0..n-1: p[i+1] = (p[i] + nums[i]) mod k

first[q] = smallest i in 0..n with p[i] == q, or -1
order = [q for q in 0..k-1 if first[q] != -1], sorted by first[q]
pos[a] = 0 for all a
best[q] = first[q] if first[q] != -1 else infinity

ans = 0
for i in 0..n-1:
    a = nums[i] mod k
    while pos[a] < len(order) and first[order[pos[a]]] <= i:
        q = order[pos[a]]; pos[a] += 1
        best[(q + 2*a) mod k] = min(best[(q + 2*a) mod k], first[q])
    if best[p[i+1]] != infinity:
        ans = max(ans, i + 1 - best[p[i+1]])
return ans
```

By induction on `i`, `best[t]` is the minimum `l` over all triples `(l, m, t)` with `m <= i`, `l <= m`, and `p[l] + 2 * a_m == t (mod k)`: a remainder `q` enters when `i` first reaches `first[q]` for that `a`, and it only ever lowers `best`. Hence every valid subarray ending at `i` has `l >= best[p[i+1]]`, giving length at most `i + 1 - best[p[i+1]]`, and the `best` entry is realized by an actual valid subarray, so the bound is attained. Maximizing over right ends gives the answer.

## Complexity

- **Time:** `O(n + k^2 + k log k)` - the sweep dominates, and `k <= 3000`.
- **Space:** `O(n + k)` for the prefix remainders and the remainder tables.

## Edge cases

- `k = 1`: every subarray is valid, answer `n`.
- Negative values: normalize both prefix remainders and `a` into `[0, k)`.
- A single element: 1 when it is divisible by `k`, otherwise 0.
- No valid subarray: `best[p[i+1]]` stays infinity or yields length 0, and the answer is 0.
- Repeated values: many `m` share the same `a`; the pointers ensure each `q` is paired with `a` once.
