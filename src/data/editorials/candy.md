Each child needs at least one candy, and a child with a higher rating than a neighbor needs more candy than that neighbor. We want the minimum total. The trap is a single greedy pass: handing out candies left to right handles rising runs but ignores a long falling run, so `[1,2,3,2,1]` would underpay the tail. Repeatedly fixing violations is also unattractive - it is quadratic on a zig-zag.

## The key observation

The constraints only ever compare adjacent children, and each child has two neighbors. Split the condition into two independent one-directional problems:

- `left[i]`: the minimum candies child `i` needs from the left rule alone (`ratings[i] > ratings[i-1]`).
- `right[i]`: the minimum from the right rule alone (`ratings[i] > ratings[i+1]`).

Each is a simple scan: start everyone at `1`, and extend an increasing run by one. A valid assignment must dominate both arrays, so `max(left[i], right[i])` is a lower bound for every child - and it is also feasible. When `ratings[i] > ratings[i-1]`, the right array at `i-1` is `1` (the run from `i-1` cannot descend through `i`), so `max[i] >= left[i] = left[i-1] + 1 = max[i-1] + 1`. The mirrored argument covers the right neighbor. Taking the max therefore satisfies both rules.

## Approach

```text
left = [1] * n
for i = 1 to n-1:
    if ratings[i] > ratings[i-1]: left[i] = left[i-1] + 1

right = [1] * n
for i = n-2 down to 0:
    if ratings[i] > ratings[i+1]: right[i] = right[i+1] + 1

return sum(max(left[i], right[i]) for i)
```

## Complexity

- **Time:** $O(n)$ - two linear scans plus one sum.
- **Space:** $O(n)$ for the two arrays.

## Edge cases

- `n = 1`: returns `1`.
- Equal ratings: no rule applies between equals, so both get `1` - `[1,2,2]` gives `1 + 2 + 1 = 4`.
- Strictly increasing: candies are `1..n`; strictly decreasing: `n..1`.
- Local minima (including both ends when they are valleys) get exactly `1`.
- Ratings of `0` are fine - only comparisons matter, not magnitudes.
