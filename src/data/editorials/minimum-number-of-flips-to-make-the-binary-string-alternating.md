Two operations are allowed on a binary string `s`: rotate it left by one (move the first character to the end) any number of times, and flip any single bit at a cost of one. Return the minimum number of flips needed to make the string alternating. Rotations are free, so the real question is which rotation to settle on - and with length up to $10^5$, trying every rotation and recounting mismatches from scratch is $O(n^2)$ and too slow.

The naive trap is to simulate: rotate, count mismatches against both alternating patterns, keep the best. The count is the only expensive part, and it barely changes when the window slides by one.

## The key observation

For a fixed rotation there are exactly two alternating targets (`0101...` and `1010...`), and they are complements: every position mismatches exactly one of them. So if `cnt` is the number of mismatches against the pattern that starts with `0`, the other pattern costs `n - cnt`, and the rotation's cost is `min(cnt, n - cnt)`.

Now view the rotations as windows of length $n$ over the doubled string `s + s`. Sliding the window one step right removes one character and adds one, so `cnt` can be updated in $O(1)$: subtract the leaving character's contribution and add the entering character's.

## Approach

Compare `s` with the infinite pattern `0101...`, using absolute index parity: `cnt = sum(s[i] != "01"[i % 2])`. Initialise `ans = min(cnt, n - cnt)` for the unrotated window. Then for `i` from 0 to $n-1$:

1. Remove `s[i]` from the window at position parity `i % 2`: `cnt -= s[i] != "01"[i % 2]`.
2. Add it back at the end of the window, position `i + n`: `cnt += s[i] != "01"[(i + n) % 2]`.
3. Update `ans = min(ans, cnt, n - cnt)`.

After $n$ steps the window is back where it started, so all $n$ rotations have been examined.

```text
cnt = sum(s[i] != "01"[i % 2] for i in 0..n-1)
ans = min(cnt, n - cnt)
for i in 0..n-1:
    cnt -= s[i] != "01"[i % 2]
    cnt += s[i] != "01"[(i + n) % 2]
    ans = min(ans, cnt, n - cnt)
return ans
```

The invariant is that before iteration `i`, `cnt` counts mismatches between the window `s[i .. i+n-1]` (read in the doubled string) and the pattern `0101...` aligned at absolute positions. The update removes the character at position `i` and inserts it at position `i + n`, which is exactly the window shift; the parity `(i + n) % 2` automatically handles whether $n$ is even or odd. Every rotation is one of these windows, and for each the two targets cost `cnt` and `n - cnt`, so the running minimum is the answer. Flips can be deferred to the end because a flip commutes with rotation - it changes a character, not its position.

## Complexity

- **Time:** $O(n)$ - one initial count and $n$ constant-time updates.
- **Space:** $O(1)$ - a few counters.

## Edge cases

- `n = 1`: a single character is already alternating, answer 0.
- Already alternating: `cnt` is 0 or $n$, and the minimum is 0.
- All zeros: the answer is $\lfloor n/2 \rfloor$, the number of positions of one parity, e.g. `000` -> 1 flip, `0000` -> 2.
- Odd $n$: the parity of the entering character flips, which is why the update uses `(i + n) % 2` rather than `i % 2`.
- Even $n$: the entering character keeps its parity, and the same formula still applies.
