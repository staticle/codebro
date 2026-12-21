A string of `W` and `B` blocks is given, and one operation turns a `W` into a `B`. Return the minimum operations needed to create at least `k` consecutive black blocks. With `n <= 100` even a brute force passes, but the clean solution is linear. The trap is to overthink it: you never need to recolor outside the stretch that becomes the run, and inside it the cost is simply the number of whites - a black block is already done, and a white one must be recolored exactly once.

## The key observation

Any final run of `k` black blocks occupies some window of `k` positions. For a fixed window with `w` white blocks, at least `w` recolors are necessary (each white must change) and `w` are sufficient (recolor exactly those). So the answer is the minimum white count over all windows of length `k`, which a sliding window computes for all windows in one pass.

## Approach

- Count the whites in `blocks[0:k]`; that is both the initial window count and the initial answer.
- Slide the window one position at a time: when entering index `i`, add 1 if `blocks[i] == 'W'` and subtract 1 if the leaving block `blocks[i-k] == 'W'`.
- Keep the minimum count seen.
- Return it.

```text
ans = count of 'W' in blocks[0:k]
cnt = ans
for i in k .. len(blocks)-1:
    if blocks[i] == 'W': cnt += 1
    if blocks[i-k] == 'W': cnt -= 1
    ans = min(ans, cnt)
return ans
```

The window count is exact by induction: after the update, `cnt` equals the number of whites in `blocks[i-k+1 .. i]`, because exactly one block (the entering one) is added and exactly one (the leaving one) is removed. Any valid strategy must fully blacken some `k`-window, so its cost is at least that window's white count; recoloring the whites of the minimum window achieves the run. The minimum is therefore both a lower bound and achievable.

## Complexity

- **Time:** `O(n)` - one pass with constant work per position.
- **Space:** `O(1)` beyond the input.

## Edge cases

- `k = n`: the answer is the total number of whites.
- All blocks already black: 0.
- All white: `k`.
- `k = 1`: 0 if any black exists, otherwise 1.
- A window that is already all black gives 0, which the minimum cannot improve on.
- Overlapping windows are handled naturally by the slide.
