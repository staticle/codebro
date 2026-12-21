Choose a contiguous run of shelves and take a strictly increasing number of books from each - shelf `i` takes fewer than shelf `i + 1` - never more than the shelf holds, and maximize the total. With up to `10^5` shelves, the naive trap is trying every left/right pair and filling greedily: `O(n^2)`. The per-shelf cap and the strict-increase rule interact locally, which points at one pass with a monotonic stack plus a DP.

## The key observation

For a fixed right end `i`, the count on shelf `t <= i` is capped twice: by `books[t]`, and by `books[i] - (i - t)` (each step to the right needs at least one more book). The second cap grows as we move left, so it binds exactly while `books[t] >= books[i] - (i - t)`, i.e. while `books[t] - t >= books[i] - i`. Define `nums[t] = books[t] - t`; the run can extend left while `nums[t] >= nums[i]`. The first shelf with a strictly smaller `nums` value - call it `left[i]` - stops it, and a monotonic increasing stack finds that shelf in linear time.

## Approach

- Compute `nums[i] = books[i] - i`.
- Monotonic stack: pop while `nums[top] >= nums[i]`; `left[i]` is the new top (`-1` if empty); push `i`.
- `dp[i]` is the best total for a run ending at shelf `i`. With `j = left[i]` and `cnt = min(books[i], i - j)`, the run takes `books[i] - cnt + 1 .. books[i]`, an arithmetic series `s = (u + books[i]) * cnt / 2` with `u = books[i] - cnt + 1`; then `dp[i] = s + (j == -1 ? 0 : dp[j])`.
- The answer is `max(dp)`.

```text
nums[i] = books[i] - i
for i:
    while stack nonempty and nums[top] >= nums[i]: pop
    left[i] = stack.top or -1
    push i

for i:
    j = left[i]
    cnt = min(books[i], i - j)
    u = books[i] - cnt + 1
    s = (u + books[i]) * cnt / 2
    dp[i] = s + (j == -1 ? 0 : dp[j])
return max(dp)
```

`dp[i]` is the maximum for a run whose right end is `i`. On `(left[i], i]` every cap `books[t]` is at least `books[i] - (i - t)`, so the arithmetic cap is the only one, and taking it on every shelf is simultaneously optimal. At `left[i]` we have `books[left[i]] < u - 1`, so the best run ending there ends below `u` and can be concatenated - `dp[left[i]]` already takes exactly `books[left[i]]` at that shelf. Any run ending at `i` either lies inside `(left[i], i]`, scoring at most `s`, or crosses `left[i]`, and then its prefix is a valid run ending at `left[i]`.

## Complexity

- **Time:** `O(n)` - each index is pushed and popped once, then one DP step.
- **Space:** `O(n)` for `left`, `dp` and the stack.

## Edge cases

- One shelf: the answer is `books[0]`.
- `books[i] = 0`: the run takes nothing there, but the shelf can still be the base of `dp` for the right side.
- Equal adjacent heights, `[3, 3]`: the `>=` pop makes them stop each other; the answer is `5` (take 2 then 3).
- Decreasing heights do not force single-shelf runs: `[5, 4, 3]` takes `1, 2, 3` for `6`.
- Totals reach `10^10` (a ramp over `10^5` shelves of height `10^5`), so use 64-bit arithmetic - the Java reference returns `long`.
