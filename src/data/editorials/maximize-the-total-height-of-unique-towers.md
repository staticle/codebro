Assign each tower a distinct positive integer height, with tower `i` capped by `maximumHeight[i]`, maximizing the total. With up to `10^5` towers and caps up to `10^9`, the trap is assigning each tower its cap and only then deduplicating - or exploring assignments - instead of deciding the order in which towers should claim heights. Since every height is unique, the real question is which tower deserves which slot in a descending ladder.

## The key observation

Sort the caps in descending order. In any feasible assignment, the heights can also be sorted descending without breaking feasibility: if a smaller cap `b` holds a taller height than a larger cap `a`, swapping is safe because the taller height already fit under `b <= a` and the shorter one fits under `b`. So there is an optimal assignment whose heights descend along the sorted caps. The best such ladder is obtained greedily: the first tower takes its full cap, and each next tower takes `min(cap, previous - 1)` - the largest unused height it can still afford.

## Approach

Sort `maximumHeight` descending (the C++ reference uses `ranges::sort(..., greater<int>())`; Python sorts ascending and iterates reversed). Track `mx`, the last assigned height, initialized to infinity. For each cap `x`: set `x = min(x, mx - 1)`; if `x <= 0`, return `-1`; otherwise add `x` and set `mx = x`.

```text
sort maximumHeight descending
ans = 0
mx = infinity
for x in maximumHeight:
    x = min(x, mx - 1)
    if x <= 0: return -1
    ans += x
    mx = x
return ans
```

The invariant after processing the `i` largest caps is that the assigned heights are the lexicographically largest feasible descending sequence for them: each height is distinct, positive, under its cap, and no coordinate can be raised without lowering an earlier one. Any other feasible assignment, sorted descending, satisfies `h_0 <= c_0` and `h_i <= min(c_i, h_{i-1} - 1)`, so a straightforward induction bounds it coordinatewise by the greedy output - hence the greedy sum is maximal. If the clamp yields `x <= 0`, the tower cannot receive any positive unused height below its cap: all integers `1..min(c_i, mx-1)` are exhausted, so no feasible assignment exists and `-1` is correct.

## Complexity

- **Time:** `O(n log n)` - dominated by the sort; the sweep is `O(n)`.
- **Space:** `O(1)` auxiliary beyond sorting in place (Python's `sorted` copy aside).

## Edge cases

- One tower: the answer is its cap.
- `[2, 2, 1]`: the ladder is `2, 1, 0` - return `-1`.
- Huge caps with a single tower each: the sum reaches about `10^14`, so use 64-bit (`long`, `int64`) in typed languages.
- Equal caps: each duplicate is pushed down by one, which is exactly the greedy clamp.
- The cap itself is the ceiling for the first tower; no height above the largest cap is ever usable.
