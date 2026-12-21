For each day, report how many days until a strictly warmer day, or `0` if none comes. With up to `10^5` days, scanning forward from each one is the naive trap. What matters is that once a warmer day exists to the right, colder days behind it can never be the answer for anything earlier - a monotonic stack captures exactly that domination.

## The key observation

Scan from right to left, keeping a stack of indices that are still candidates for warmer days. Temperatures increase from the top of the stack to the bottom, and indices increase the same way, so the top is always the nearest surviving candidate. When today is at least as warm as the top, that day is dominated and can be discarded forever.

## Approach

- Initialize `ans` with zeros and an empty stack.
- Walk `i` from `n-1` down to `0`.
- While the stack is non-empty and the temperature at its top is `<= temperatures[i]`, pop.
- If the stack is non-empty, `ans[i] = stack.top - i`.
- Push `i`.

```text
ans = [0] * n
stack = []
for i = n-1 down to 0:
    while stack and temp[stack.top] <= temp[i]:
        stack.pop()
    if stack:
        ans[i] = stack.top - i
    stack.push(i)
return ans
```

Popping is safe: if day `j` has `temp[j] <= temp[i]` with `i < j`, then for any earlier day `p < i`, `j` cannot be the first warmer day because `i` is closer and at least as warm. So every popped day is dominated for all remaining positions. After the pops, the top has a strictly greater temperature than today; it is the nearest such index because anything between `i` and the top was already removed by an intervening warmer-or-equal day. If the stack is empty, every day to the right was dominated, which implies none of them was strictly warmer - otherwise it could not have been popped - so the answer stays `0`. Each index is pushed once and popped at most once.

## Complexity

- **Time:** `O(n)` - each index enters and leaves the stack at most once.
- **Space:** `O(n)` for the stack in the worst case (strictly decreasing temperatures).

## Edge cases

- Strictly decreasing temperatures: every day is popped, all answers are `0`.
- Equal temperatures: popped, because "warmer" is strict; `[70, 70]` gives `[0, 0]`.
- Increasing temperatures: `[1, 1, ..., 0]` - each day's next day is warmer.
- A single day: `[0]`.
- Maximum length `10^5`: still linear, and values fit easily in counters.
