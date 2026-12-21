Given a binary string, decide whether its longest contiguous block of `1`s is strictly longer than its longest block of `0`s. A character that never appears has longest block length $0$, so an all-`1`s string is a yes. The naive trap is splitting the string into runs by hand and losing track of the empty cases, or scanning for one character and forgetting to reset the counter at the right moment; the clean version measures the longest run of a given character in one pass and compares the two measurements.

## The key observation

Only the maximum run length of each character matters, and each maximum is computable in a single pass: keep the current run length, reset it whenever the character changes, and record the best seen so far.

## Approach

`longest(x)` scans the string left to right. When the current character equals `x`, increment `run` and update `best` with it; otherwise zero `run`. After the scan, `best` is the longest block of `x`. The answer is `longest('1') > longest('0')`, with the strict comparison.

```text
longest(x):
    run = 0
    best = 0
    for c in s:
        if c == x:
            run += 1
            best = max(best, run)
        else:
            run = 0
    return best

return longest('1') > longest('0')
```

After processing a prefix of the string, `run` is the length of the block of `x` ending at the current position ($0$ if the current character is not `x`), and `best` is the longest block of `x` in that prefix. Both hold initially at $(0, 0)$ and are preserved by the update, so after the full scan `best` is the longest block in the string. Comparing the two maxima with `>` is exactly the requested condition, and the zero default correctly covers a character that never occurs.

## Complexity

- **Time:** $O(n)$ - two linear passes (or one pass tracking both characters).
- **Space:** $O(1)$ - only counters are stored.

## Edge cases

- All `1`s: the longest `0` block is $0$, so the result is true.
- All `0`s: false.
- Equal longest blocks, such as `111000`: false, because the comparison is strict.
- A single character: true exactly when it is `1`.
- Alternating string: both maxima are $1$, so false.
