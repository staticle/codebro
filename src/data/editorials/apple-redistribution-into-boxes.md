Packs can be split across boxes, so the individual pack sizes are irrelevant: only the total number of apples matters. The task becomes covering that total with as few box capacities as possible, and the naive trap is treating it as bin packing or a subset-sum DP - splitting removes all packing constraints, leaving a pure "largest capacities first" problem. Intuitively, if some selection of boxes works, swapping any box for a larger unused one still works, so an optimal selection can always be assumed to be the largest capacities. At most 50 boxes, but even sorting is trivially cheap.

## Approach

Sum the apples. Sort `capacity` in descending order and subtract capacities one by one, counting boxes, until the remaining total is zero or negative. The count at that point is the answer.

```text
s = sum(apple)
sort capacity descending
for i in 1..m:
    s -= capacity[i-1]
    if s <= 0:
        return i
```

After taking `t` boxes greedily, the remaining deficit is `total - (sum of the t largest capacities)`. If it first becomes non-positive at `t`, those `t` boxes can hold everything. No smaller count can: after `t-1` boxes the sum of the largest `t-1` capacities is still below the total, and any other choice of `t-1` boxes has capacity no larger. Hence the greedy count is minimal.

## Complexity

- **Time:** `O(m log m)` for the sort, plus `O(n + m)` for sums and the scan.
- **Space:** `O(1)` extra beyond the sorted input.

## Edge cases

- A single box that already holds everything: the loop returns `1` on the first iteration.
- The total exactly equals a prefix of the sorted capacities: `s` hits `0`, and the `<= 0` check returns that count.
- Equal capacities: order among them does not matter.
- A single pack larger than every box is fine, since it can be spread across several boxes.
- The input guarantees feasibility, so the loop always returns; `n` and `m` up to 50 keep everything small.
