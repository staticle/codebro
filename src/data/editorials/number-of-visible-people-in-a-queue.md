`n` people with distinct heights stand in a queue, and person `i` can see `j > i` when everyone strictly between them is shorter than both. We must count, for each person, how many people to the right they can see. The naive check is $O(n^3)$ (all pairs times a max scan) or $O(n^2)$ with prefix maxima; $n$ is $10^5$, so we need a linear-ish solution.

## The key observation

Scanning from the right, only a monotonic "skyline" matters: the people who survive when each newcomer hides everyone shorter behind them. Maintain a stack of heights strictly decreasing from bottom to top. For person `i`, everyone on the stack shorter than `heights[i]` is visible and is popped; the first remaining person (taller than `i`) is visible too; then `i` is pushed. People hidden behind a taller person are never visible to anyone further left, which is exactly why they can be discarded.

## Approach

```text
ans = [0] * n
stk = []
for i from n-1 down to 0:
    while stk not empty and stk.top < heights[i]:
        ans[i] += 1
        stk.pop()
    if stk not empty:
        ans[i] += 1
    stk.push(heights[i])
return ans
```

Invariant: after processing `i`, the stack (bottom to top) holds a strictly decreasing sequence of heights, and it is exactly the people to the right of `i` that a person at `i`, taller than all of them, would see. When `i` arrives, each popped element `h` is visible: every person between `i` and it must be shorter than `h`, otherwise `h` would have been popped when that person was processed, and `heights[i] > h`, so the minimum of the two endpoints exceeds everything between. The element left on top (if any) is taller than `i` and also visible, because all people between were shorter than it - otherwise it would have been popped. Anyone below it is hidden: it is taller and closer. So the count is exact.

## Complexity

- **Time:** $O(n)$ - each person is pushed once and popped at most once.
- **Space:** $O(n)$ for the stack in the worst case (a decreasing queue).

## Edge cases

- The last person always sees nobody: answer 0.
- Increasing heights `[1,2,3]` give `[1,1,0]` - each person sees only the next.
- Decreasing heights `[3,2,1]` give `[2,1,0]` - person 0 sees both.
- `n = 1` returns `[0]`.
- Heights are distinct by the constraints, so the stack never holds equal values.
