You are given a binary string `s` and may perform at most one trade: first turn a contiguous block of `'1'`s that is surrounded by `'0'`s into `'0'`s, then turn a contiguous block of `'0'`s that is surrounded by `'1'`s into `'1'`s. Return the maximum number of `'1'`s afterwards. The string is conceptually augmented with a `'1'` at both ends, and those extra `'1'`s do not count. With `n` up to `10^5`, trying every pair of blocks is `O(n^2)`. The traps are forgetting the augmentation (a zero run at either end can still be part of the converted block) and miscounting the trade's value by including the removed `'1'` run.

## The key observation

Run-length encode the string. A trade chooses a `'1'` run with a `'0'` run on each side; after the first step those three runs merge into one zero block, which the second step flips to ones. The middle `'1'` run is removed and then regained, so it cancels: the net gain is just `leftZero + rightZero`. The baseline is the current number of ones. So we need the maximum sum of two consecutive zero-run lengths (separated by exactly one one-run), or 0 if no trade helps.

## Approach

The reference solution makes a single scan over the runs:

- Keep `ans` = total ones, `pre` = length of the previous zero run (initially minus infinity), `mx` = best gain (initially 0).
- For each run of length `cur`: if it is ones, add `cur` to `ans`; if it is zeros, update `mx = max(mx, pre + cur)` and then `pre = cur`.
- Return `ans + mx`.

```text
ans = 0
i = 0
pre = -infinity
mx = 0
while i < n:
    j = i + 1
    while j < n and s[j] == s[i]:
        j += 1
    cur = j - i
    if s[i] == "1":
        ans += cur
    else:
        mx = max(mx, pre + cur)
        pre = cur
    i = j
ans += mx
return ans
```

Every trade corresponds to exactly one `'1'` run and the two zero runs around it, and its gain is the sum of those zero-run lengths, so the scan sees every possible trade when it processes the second zero run of the pair. The `-infinity` seed prevents pairing the first zero run with a nonexistent predecessor, and `mx = 0` encodes "no trade". Runs at the boundaries are fine: the augmented `'1'`s make a zero block that touches either end count as surrounded by ones, and the first zero run can still be the left half of a pair. Since `ans` counts all ones and `mx` is the best achievable net gain, `ans + mx` is the optimum.

## Complexity

- **Time:** `O(n)` - each character is visited once while forming runs.
- **Space:** `O(1)` - only counters are kept.

## Edge cases

- All ones: no zero run, `mx = 0`, answer `n`.
- All zeros: one zero run with no neighboring pair, `mx = 0`, answer 0 (there is no `'1'` block to trade).
- `"01"`: answer 1.
- `"0100"`: runs `0,1,0,0`; gain `1 + 2 = 3`, baseline 1, answer 4.
- `"010"`: the whole string becomes ones, answer 3.
- `"101"`: no `'1'` run surrounded by zeros, answer stays 2.
- A zero run at both ends: the trade can flip everything between them, so both lengths are gained.
