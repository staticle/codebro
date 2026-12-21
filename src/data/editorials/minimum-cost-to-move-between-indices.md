`nums` is strictly increasing, and each query asks for the cheapest way to travel from index `l` to index `r`. From any index you may jump to any other index, paying the value difference, or step to `closest(x)` - the adjacent index with the smallest value difference, ties going to the smaller index - for cost 1. With `n` and the query count both up to `10^5`, a shortest-path search per query is hopeless; the sorted structure is what makes the answer cheap.

## The key observation

Because `nums` is strictly increasing, a direct jump from `x` to `y` costs `|nums[x] - nums[y]|`, exactly the sum of the adjacent gaps it spans. An adjacent step costs either `1` (a closest move) or the gap itself, and `1` never exceeds a gap, so replacing any jump by adjacent steps never costs more, and backtracking across an edge only adds non-negative cost. The optimal route is therefore a monotonic walk over adjacent indices, and its cost is a sum of per-step costs. The closest move is directed, so the cost of a step depends on the direction of travel.

## Approach

For an interior index, `closest(x)` is `x - 1` when the left gap is at most the right gap and `x + 1` otherwise; endpoints have a single neighbor. One scan builds two prefix sums. `s1[i]` accumulates the cost of the step `i - 1 -> i` when moving right: `1` when `closest(i - 1) == i` (left gap strictly greater than right gap, or `i == 1`), else the gap. `s2[i]` accumulates the cost of the step `i -> i - 1` when moving left: `1` when `closest(i) == i - 1` (left gap at most right gap, or `i == n - 1`), else the gap. A query with `l < r` costs `s1[r] - s1[l]`; with `l > r` it costs `s2[l] - s2[r]`.

```text
s1 = [0] * n
s2 = [0] * n
for i in 1 .. n - 1:
    c1 = 1
    if i > 1 and nums[i-1] - nums[i-2] <= nums[i] - nums[i-1]:
        c1 = nums[i] - nums[i-1]
    c2 = 1
    if i < n - 1 and nums[i] - nums[i-1] > nums[i+1] - nums[i]:
        c2 = nums[i] - nums[i-1]
    s1[i] = s1[i-1] + c1
    s2[i] = s2[i-1] + c2

for each query (l, r):
    ans = (l < r) ? s1[r] - s1[l] : s2[l] - s2[r]
```

Correctness rests on the walk argument: every jump decomposes into adjacent gaps, each adjacent step costs at most its gap, so some monotonic adjacent walk attains the optimum, and the two prefix sums evaluate exactly that walk's cost in either direction. The per-step rule matches the tie-breaking definition of `closest`: a cost-1 step exists rightward from `i - 1` precisely when the left gap exceeds the right gap, so `closest(i - 1) = i`; endpoints default to cost 1 since their single neighbor is always closest.

## Complexity

- **Time:** `O(n + q)` - one scan plus `O(1)` per query.
- **Space:** `O(n)` for the two prefix arrays.

## Edge cases

- `l == r`: both differences are `0`.
- `l > r` uses the leftward prefix sums; direction matters because the closest move is directed.
- Equal adjacent gaps: the tie goes to the smaller index, so a rightward step over an equal-gap edge costs the gap.
- Index `0` only has `closest = 1` and index `n - 1` only `n - 2`, so their steps cost 1.
- `n = 2`: the single edge costs 1 in both directions.