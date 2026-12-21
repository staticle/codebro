Rearrange `s` so that equal characters are at least `k` positions apart, or return the empty string if no such arrangement exists. The string can be $3 \cdot 10^5$ characters of lowercase letters, and `k` can be 0, larger than the alphabet, or larger than the string. The naive traps are backtracking through arrangements (exponential) and blind interleaving by frequency without tracking when each letter becomes available again.

## Approach

Greedy with a max-heap plus a cooldown queue:

1. Count the 26 letters and push `(count, letter)` into a max-heap for every letter with a positive count.
2. Repeatedly pop the most frequent letter, append it to the answer, decrement its count, and push it into a FIFO queue of recently used letters.
3. When the queue's length reaches `k`, pop its front back into the heap if it still has copies. Since the queue holds the last `k - 1` placed letters plus the current one, a letter re-enters only after `k - 1` others were placed after it - distance at least `k`.
4. If the heap empties before all characters are placed, return `""`.

```text
cnt = counts of s
pq = max-heap of (cnt[c], c) for cnt[c] > 0
q = empty deque; ans = []
while pq is not empty:
    (c, ch) = pop pq
    ans.append(ch)
    q.append((c - 1, ch))
    if len(q) >= k:
        (c2, ch2) = q.popleft()
        if c2 > 0: push (c2, ch2) into pq
return "" if len(ans) < len(s) else join(ans)
```

The reference always appends the popped letter to the queue, even when its count is now zero, so the cooldown window stays exactly `k` pops wide regardless of whether a letter is finished.

The greedy always places the currently most frequent available letter. If it ever stalls with characters left, none of the remaining letters is available, meaning each was placed within the last `k - 1` positions; any completion would violate the distance for one of them, so no arrangement exists. If the greedy finishes, the cooldown queue guarantees every repeat was separated by at least `k - 1` other placements, so the output is valid.

## Complexity

- **Time:** `O(n log 26)` - each character costs one heap operation over at most 26 letters, effectively `O(n)`.
- **Space:** `O(26 + k)` for the heap and queue, plus `O(n)` for the output.

## Edge cases

- `k <= 1`: no constraint; the queue releases immediately.
- `k` larger than the alphabet: still fine, the queue just delays longer.
- `"aabbcc"` with `k = 3`: `"abcabc"`.
- `"aaabc"` with `k = 3`: impossible, returns `""`.
- One letter dominating: `"aaaa"` with `k = 2` is impossible since four copies cannot be two apart in four slots.
- `k = 0`: behaves like `k = 1`.
