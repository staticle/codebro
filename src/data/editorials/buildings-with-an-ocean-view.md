Buildings stand in a line with the ocean to the right. A building has an ocean view when every building to its right is strictly shorter. With $n$ up to $10^5$, checking each building's whole right side is $O(n^2)$. The trap is checking only the nearest building, or forgetting that equal heights block the view - a building of the same height to the right obstructs just as surely as a taller one. Scanning from the right makes the needed information - the maximum of everything to the right - available in one pass.

## The key observation

A building sees the ocean iff its height exceeds the maximum height among buildings to its right. Scanning right to left, that maximum is exactly the largest height seen so far, so each building needs one comparison against a running maximum that is updated as we go.

## Approach

1. Start with `mx = 0` (the empty suffix) and an empty answer list.
2. Walk `i` from `n - 1` down to `0`.
3. If `heights[i] > mx`, building `i` has a view: append `i` and set `mx = heights[i]`.
4. Reverse the collected indices before returning, since they were appended from right to left.

```text
ans = []
mx = 0
for i from n - 1 down to 0:
    if heights[i] > mx:
        ans.append(i)
        mx = heights[i]
return reverse(ans)
```

The invariant is that before examining `i`, `mx` equals the maximum of `heights[i+1..n-1]` (0 for the empty suffix, and every height is positive). The test `heights[i] > mx` is therefore exactly "all buildings to the right are strictly shorter". A rejected building is blocked by something at least as tall, so it correctly has no view. Accepted indices are appended in decreasing order, and reversing yields the required increasing order.

## Complexity

- **Time:** $O(n)$ - one pass, constant work per building, plus the reversal.
- **Space:** $O(n)$ for the answer list; $O(1)$ auxiliary beyond it.

## Edge cases

- The last building is always accepted: the suffix is empty, `mx = 0`, and heights are at least 1.
- Equal heights: the right one blocks the left, so `[2,2]` returns `[1]` - the comparison must be strict.
- Strictly increasing heights: every building is accepted.
- Strictly decreasing heights: also every building, since each is taller than everything to its right - `[4,3,2,1]` returns all indices.
- A single building returns `[0]`.
- The output must be ascending, which is why the right-to-left collection is reversed.
