The magical string over `{1, 2}` describes itself: the sequence of its run lengths equals the string itself. Return how many 1s appear in the first `n` characters. With `n <= 10^5`, direct generation is linear and easy; the trap is overthinking it by trying to recursively validate the self-description, or materializing far more than needed. One constructive observation is enough.

## The key observation

Runs alternate between 1 and 2, so once the value of the last run is known, the next run's value is `3` minus it. And the length of the next run is read from `s` itself at position `i`, because the run-length sequence is `s`. Seed `"122"` (runs `1`, `22`) and start `i = 2`.

## Approach

- `s = [1, 2, 2]`, `i = 2`.
- While `len(s) < n`: `cur = 3 - s[-1]`; append `cur` repeated `s[i]` times; `i += 1`.
- Return the count of 1s in the first `n` entries.

```text
s = [1, 2, 2]
i = 2
while len(s) < n:
    cur = 3 - s[-1]
    s += [cur] * s[i]
    i += 1
return count of 1 in s[:n]
```

Invariant: `s` is a prefix of the magical string, `i` is the index of the next run length to read, and `s[-1]` is the value of the last run. The next run must have the opposite value (runs are maximal), namely `3 - s[-1]`, and its length must be `s[i]` because the run-length sequence equals the string. Appending exactly that run extends the prefix correctly and advances `i` by one. Starting from the true seed, induction gives a correct prefix of length at least `n`, and its first `n` characters contain exactly the requested count.

## Complexity

- **Time:** `O(n)` - each appended run advances `i` by one and adds at least one character, so the total work is proportional to the final length (at most `n + 1`).
- **Space:** `O(n)` for the generated prefix.

## Edge cases

- `n = 1`: `"1"` has one 1.
- `n = 2`: `"12"` has one 1.
- `n = 3`: `"122"` has one 1.
- `n = 6`: `"122112"` has three 1s.
- `n` cutting a run in the middle: the slice `s[:n]` counts only the visible part.
- The loop can overshoot by one run; the final slice handles that.
