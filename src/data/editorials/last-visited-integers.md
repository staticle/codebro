The process is a small simulation: positive integers are recorded as "visited", and every run of consecutive `-1`s asks for the k-th most recently visited integer, where k is how many `-1`s the current run has seen so far (including the current one). If the run asks for more than have been visited, the answer is `-1`. With `nums.length <= 100` any careful implementation passes; the trap is a literal translation - prepending every positive to the front of a list is `O(n)` per insert, and recomputing the run length by scanning backwards is easy to get wrong at run boundaries. The reference does neither.

## The key observation

"Prepend to the front" and "index the k-th from the back" describe the same order: after appending each positive to the end of `seen`, the k-th most recent value is simply `seen[-k]` (or `seen[seen.size() - k]`). A single counter `k` tracks the current run: it increments on `-1` and resets to 0 on a positive, so no backward scan is needed.

## Approach

- Keep `seen`, an append-only list of positive values, and `ans`, the output.
- Keep `k`, the length of the current consecutive `-1` run.
- For each `x` in `nums`:
  - if `x == -1`, increment `k`; if `k > len(seen)` append `-1`, else append `seen[-k]`;
  - otherwise reset `k = 0` and append `x` to `seen`.
- Return `ans`.

```text
seen = []
ans = []
k = 0
for x in nums:
    if x == -1:
        k += 1
        if k > len(seen):
            ans.append(-1)
        else:
            ans.append(seen[-k])
    else:
        k = 0
        seen.append(x)
return ans
```

Invariant: at the start of each iteration, `seen` holds exactly the positive values seen so far in order, and `k` is the number of consecutive `-1`s ending at the previous position. Therefore `seen[-k]` is the k-th most recent visited integer, and the `-1` branch fires exactly when that many do not exist. Resetting `k` on a positive is what makes the count "consecutive": a `-1` after a positive starts a fresh run of length 1. Each element is processed once, so the simulation is linear.

## Complexity

- **Time:** `O(n)` - one pass, constant work per element.
- **Space:** `O(n)` for `seen` and the output.

## Edge cases

- `-1` before any positive: `k = 1 > 0`, answer `-1`.
- A run longer than `seen`: every extra `-1` answers `-1` (e.g. `[1,2,-1,-1,-1]` gives `[2,1,-1]`).
- Array of only positives: `ans` is empty.
- Array of only `-1`s: `ans` is all `-1`.
- A positive resets the run, so `[1,-1,2,-1,-1]` gives `[1,2,1]`.
