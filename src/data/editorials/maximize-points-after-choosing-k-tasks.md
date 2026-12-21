Each of `n` tasks (`n <= 10^5`) is completed with either technique 1, earning `technique1[i]` points, or technique 2, earning `technique2[i]` points, and at least `k` tasks must use technique 1 (they need not be the first `k`). Points are at most `10^5`. The trap is treating the mandatory tasks as a positional prefix or reaching for a DP over "how many forced so far" - the choice for each task is independent once the quota is fixed.

## The key observation

The baseline "technique 2 everywhere" earns `sum(technique2)`. Switching task `i` to technique 1 changes the total by exactly `delta_i = technique1[i] - technique2[i]`, independent of every other choice. So the answer is that baseline plus the sum of the deltas of the chosen subset, which must contain at least `k` indices. The `k` mandatory tasks should be the ones with the `k` largest deltas - any other forced set can be swapped to the top-`k` deltas without losing points - and every remaining task with a non-negative delta is switched as well.

## Approach

The reference sorts the indices by delta in descending order, starts from `sum(technique2)`, force-switches the first `k` indices, then scans the rest and switches only when `technique1[i] >= technique2[i]`.

```text
idx = all indices sorted by technique1[i] - technique2[i] descending
ans = sum(technique2)
for i in idx[0 : k]:
    ans = ans - technique2[i] + technique1[i]
for i in idx[k : n]:
    if technique1[i] >= technique2[i]:
        ans = ans - technique2[i] + technique1[i]
return ans
```

Consider any feasible set `S` of technique-1 tasks with `|S| >= k`, and let `T` be the global top-`k` delta indices. If `S` differs from `T`, pick `a` in `S \ T` and `b` in `T \ S`, so `delta_b >= delta_a`. Swapping `a` out and `b` in changes the score by `delta_b - delta_a >= 0` from the direct terms, and the positivity filter on the rest compensates exactly when only one of the two deltas is positive; in every case the value never decreases. Repeating the swap turns `S` into `T` without loss, so forcing the top-`k` is optimal. After the first loop the accumulator equals the baseline plus the top-`k` deltas, and each later switch adds a non-negative delta, so the final value is the maximum over all feasible sets.

## Complexity

- **Time:** `O(n log n)` for the sort, then `O(n)` for the two scans.
- **Space:** `O(n)` for the index array.

## Edge cases

- `k = 0`: no task is forced; only non-negative deltas are taken.
- `k = n`: every task is forced, so the answer is `sum(technique1)` regardless of signs.
- All deltas negative with `k < n`: the forced `k` still cost points and the rest stay on technique 2.
- Ties in delta: any order among equal deltas works; the `>=` test also allows zero-delta switches harmlessly.
- The total can reach `10^5 * 10^5 = 10^10`, which needs a 64-bit accumulator in fixed-width languages.
- One task with `k = 1`: the answer is `technique1[0]`.