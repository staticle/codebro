Split `nums` into contiguous subarrays. Inside a subarray `nums[l..r]` the cost is `nums[l] - nums[l + 1] + nums[l + 2] - ...`, i.e. signs alternate starting with `+`. Maximize the sum of costs over all subarrays of the split. With `n` up to `10^5` there are `2^(n-1)` splits, so enumeration is out; beware also the greedy "cut before every negative" - for `[1, -2, 3, 4]` keeping `-2` next to `1` turns it into `+2` and is worth it.

## The key observation

Only the sign each element receives matters. A `+` is always legal, because you can start a new subarray there. A `-` is legal only directly after a `+` of the same subarray. So a sign sequence is realizable exactly when it starts with `+` and never contains two consecutive `-`: inside a subarray signs alternate `+ - + -`, and wherever the pattern would repeat `+` you cut. The problem becomes maximizing the dot product of `nums` with a sign vector that starts `+` and has no adjacent `-`.

## Approach

The reference runs a memoized search over `(i, j)`, where `j` is the parity of elements already placed in the current subarray (`0` means the next sign would be `+`, `1` means `-`).

- Take `nums[i]` positively, either by cutting before it or by extending at an even offset: `nums[i] + dfs(i + 1, 1)`.
- If `j == 1`, also take it negatively by extending: `-nums[i] + dfs(i + 1, 0)`.
- When `j == 0`, cutting and extending produce the same expression and next state, so one branch covers both.

```text
memo = {}
dfs(i, j):
    if i == n: return 0
    if (i, j) in memo: return memo[(i, j)]
    best = nums[i] + dfs(i + 1, 1)
    if j == 1:
        best = max(best, -nums[i] + dfs(i + 1, 0))
    memo[(i, j)] = best
    return best
return dfs(0, 0)
```

`dfs(i, j)` is the best score obtainable from suffix `i..n-1` given that the current subarray has `j` elements so far (its parity). At `i = n` nothing remains, so the value is `0`. For `j = 0` the next sign inside a subarray is `+`, and cutting also gives `+`, so `nums[i] + dfs(i + 1, 1)` covers every legal choice. For `j = 1` the element may be `-` (stay, parity back to `0`) or `+` (cut, parity `1`), and both are tried. By induction on the suffix length the recursion returns the exact optimum, and memoization evaluates each state once.

## Complexity

- **Time:** `O(n)` - `2n` states with `O(1)` work each.
- **Space:** `O(n)` for the memo and the recursion depth.

## Edge cases

- `n = 1`: only `nums[0]`, which must be positive-signed.
- All negatives: pairing is profitable, e.g. `[-1, -2]` gives `-1 + 2 = 1`, better than cutting (`-3`).
- `[1, -1]` returns `2` (`1 - (-1)` in one subarray).
- Zeros change nothing.
- Large values: sums can reach `10^14`, so accumulate in 64-bit integers.
