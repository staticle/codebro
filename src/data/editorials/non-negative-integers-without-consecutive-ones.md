Count the integers in `[0, n]` whose binary representation has no two adjacent `1` bits, with `n` up to `10^9`. The naive trap is checking every number - a billion iterations - or counting only by bit length (the Fibonacci-style count of valid strings) and forgetting that the result must not exceed `n`.

## Approach

Use a digit DP over the bits of `n`, most significant bit first. The state is `(i, pre, limit)`:

- `i` is the bit position being filled, counting down to `0`.
- `pre` is the bit chosen at position `i + 1` (`0` or `1`), so we can forbid `11`.
- `limit` says whether the prefix chosen so far equals the prefix of `n`; if so, bit `i` cannot exceed `n`'s bit at `i`.

At position `i`, `up = bit i of n` when `limit` is set, otherwise `1`. Try each `j` in `0..up`, skip `j == 1` when `pre == 1`, and recurse with `limit && j == up`. When `i < 0`, one complete bit string has been built, so return `1`. Memoize the state when `limit` is false.

```text
dfs(i, pre, limit):
    if i < 0: return 1
    if not limit and memo[i][pre] is known: return memo[i][pre]
    up = bit i of n if limit else 1
    ans = 0
    for j in 0..up:
        if pre == 1 and j == 1: continue
        ans += dfs(i - 1, j, limit and j == up)
    if not limit: memo[i][pre] = ans
    return ans

return dfs(bit_length(n) - 1, 0, true)
```

Each leaf is a distinct bit string of length `L = bit_length(n)`, with leading zeros allowed, so it stands for a unique number in `[0, 2^L - 1]`; the skip rule enforces no adjacent ones. The `limit` flag prunes exactly the strings lexicographically greater than `n`: as long as the prefix matches `n`, the next bit is bounded by `n`'s bit, and once it is smaller the remaining bits are free. Zero (all zeros) is included. Hence the count is exactly the number of valid integers in `[0, n]`.

## Complexity

- **Time:** `O(log n)` - at most `2 * L` memoized states, each with two transitions, plus the two bounded states per level.
- **Space:** `O(log n)` for the memo table and recursion depth (`L <= 30` for `10^9`).

## Edge cases

- `n = 1` returns `2` (`0` and `1`).
- `n = 2` returns `3` (`0`, `1`, `10`); `11` is excluded.
- `n = 5` returns `5`; only `3` (`11`) disobeys among `0..5`.
- `n` with many leading ones, such as `2^k - 1`, exercises the `limit` branch most.
- `0` is always counted, even though the statement calls `n` positive.
