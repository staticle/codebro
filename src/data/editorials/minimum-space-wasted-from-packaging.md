Packages must each go into their own box, and boxes come from exactly one supplier - committing to its box sizes, with unlimited copies of each. A package fits a box when the box is at least as large, and the waste is the total difference between box sizes and package sizes. Minimize the total waste over all suppliers, or report `-1` if none can fit every package. With up to $10^5$ packages and $10^5$ boxes in total, trying every assignment is impossible.

The naive trap is a heavy matching per supplier; the cost is additive and monotone in box size, so a greedy assignment is optimal for each fixed supplier.

## The key observation

Total waste is $\sum(\text{box sizes used}) - \sum(\text{package sizes})$, and the second term is constant. So for a supplier we only need to minimize the sum of the box sizes used. A box holds one package, so the smallest available box that fits is always the right choice.

Sorting both sides turns this into a sweep: scanning boxes in increasing size, a box of size $b$ should take every still-unassigned package of size $\le b$ - they fit $b$ and would waste at least as much in a larger box.

## Approach

Sort `packages` once. For each supplier's box list:

1. Sort the boxes and skip the supplier if the largest box is smaller than the largest package.
2. Keep a pointer `i` into `packages` and a running `s`, the total box capacity used.
3. For each box size `b` in increasing order, find `j`, the number of packages $\le b$ from `i` onward (binary search with a lower bound), add `(j - i) * b` to `s`, and set `i = j`.
4. Keep the smallest `s` over all suppliers.

If no supplier succeeded, return -1; otherwise return $(s_{\min} - \sum \text{packages}) \bmod (10^9 + 7)$.

```text
sort(packages)
ans = inf
for box in boxes:
    sort(box)
    if packages[-1] > box[-1]: continue
    s = 0, i = 0
    for b in box:
        j = bisect_right(packages, b, lo=i)
        s += (j - i) * b
        i = j
    ans = min(ans, s)
return -1 if ans == inf else (ans - sum(packages)) % (10**9 + 7)
```

Fix a supplier and consider packages from largest to smallest. The largest package sits in some box at least as large; swapping that box for the smallest box that fits it keeps every other package feasible (a larger box is freed, which can only help) and cannot increase the box-size sum. Repeating it leaves the greedy assignment, so the sweep is minimal. Since packages are fixed, minimizing box capacity minimizes waste; the modulo applies to the final waste.

## Complexity

- **Time:** $O((n + B) \log(n + B))$ with $B = \sum_j k_j \le 10^5$ - sorting packages once, sorting each supplier's boxes, and one binary search per box.
- **Space:** $O(1)$ auxiliary beyond the inputs (the sorts are in place).

## Edge cases

- No supplier owns a box large enough for the largest package: every supplier is skipped and the answer is -1.
- Boxes exactly matching package sizes: the waste is 0.
- One package: the waste is the smallest fitting box minus the package.
- Many suppliers, only one viable: the minimum is taken across all of them.
- Waste can exceed the modulus, so it is reduced only at the end and the capacity sum must be kept in a wide type.
- Duplicate package sizes are all counted, since `bisect_right` returns the last position $\le b$.
