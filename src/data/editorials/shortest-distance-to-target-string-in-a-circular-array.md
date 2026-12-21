`words` is a circular array and `startIndex` is a position in it. In one step you may move to the next or previous word, wrapping around at either end, and you must return the fewest steps needed to reach any occurrence of `target`, or `-1` if `target` is absent. With $n \le 100$, efficiency is not the issue; the trap is handling the wrap correctly and remembering that `target` may occur more than once.

## The key observation

For an occurrence at index $i$, the straight-line index difference is $t = |i - startIndex|$. Going one way takes $t$ steps. Going the other way takes $n - t$ steps, because the two directions together make one full lap. On a circle, any longer walk just adds full laps, so the shortest distance to that occurrence is exactly

$$
\min(t,\; n-t).
$$

Since every occurrence is a valid destination, the answer is the minimum of this quantity over all indices whose word equals `target`.

## Approach

Initialize `ans = n`, a sentinel larger than every real circular distance. Scan the array once. Whenever `words[i] == target`, compute `t = abs(i - startIndex)`, update `ans` with both `t` and `n - t`, and otherwise ignore the index. At the end, return `-1` if `ans` is still `n`; otherwise return `ans`.

```text
n = len(words)
ans = n
for i, word in enumerate(words):
    if word == target:
        t = abs(i - startIndex)
        ans = min(ans, t, n - t)
return -1 if ans == n else ans
```

Each matching index is considered exactly once, and for that index the two directions are compared. The minimum over all occurrences is therefore the global shortest distance. The sentinel works because the largest possible shortest distance is at most $\lfloor n/2 \rfloor$, which is strictly less than $n$ for every $n \ge 1$; `ans == n` can only mean that no occurrence was found.

## Complexity

- **Time:** $O(n)$ - one scan of `words`, with constant work per entry.
- **Space:** $O(1)$ - only the length, the answer and a temporary distance.

## Edge cases

- `target` is at `startIndex`: $t = 0$, so the answer is `0`.
- `target` is absent: the sentinel remains and the function returns `-1`.
- `n = 1`: a matching single word gives $0$; otherwise the result is `-1`.
- Multiple occurrences: the closest one wins, even if it is not the first or last.
- A target exactly opposite the start on an even-length circle: both directions tie, and `min` returns the same value.
- `target` at index $0$ and `startIndex = n - 1`: $t = n - 1$ and $n - t = 1$, so the wrap is correctly preferred.
