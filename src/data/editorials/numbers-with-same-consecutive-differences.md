Return every `n`-digit integer (no leading zeros) whose consecutive digits differ by exactly `k`, in any order. With `n <= 9`, brute-forcing the range from `10^(n-1)` to `10^n - 1` means checking up to 900 million numbers - the naive trap. Building the numbers digit by digit instead only ever visits valid prefixes, and the output itself is the real cost.

## Approach

Grow numbers from a single leading digit:

- Start a depth-first search from each digit `1..9`; starting at `0` would create a leading zero.
- At a state `x`, if `x >= 10^(n-1)` it already has `n` digits (it began non-zero and only got multiplied by ten and incremented), so append it and stop.
- Otherwise look at the last digit `last = x % 10` and extend with `last + k` if it is at most 9, and with `last - k` if it is at least 0.
- The second extension is skipped when `k == 0`, because then both branches would produce the same digit and every number would be emitted twice.

```text
boundary = 10^(n-1)
ans = []

dfs(x):
    if x >= boundary:
        ans.append(x)
        return
    last = x % 10
    if last + k <= 9:
        dfs(x * 10 + last + k)
    if last - k >= 0 and k != 0:
        dfs(x * 10 + last - k)

for d in 1..9:
    dfs(d)
return ans
```

Every emitted number has exactly `n` digits and no leading zero, and each adjacent pair of digits differs by `k` by construction. Conversely, any valid number, read from its leading digit, is exactly a path of this search: its next digit is the previous one plus or minus `k` and stays in `0..9`, so the DFS reaches it. The `k == 0` guard is what keeps the search a tree instead of emitting the same number through both branches; for `k > 0` the two candidate digits are distinct.

## Complexity

- **Time:** `O(n * P)` where `P` is the number of valid prefixes - at most `9 * 2^(n-1)` states for `k > 0` and far fewer for `k = 0` - and each state appends at most once; with `n <= 9` this is bounded by a few thousand numbers.
- **Space:** `O(n)` recursion depth plus the output list.

## Edge cases

- `k = 0`: only the `+ k` branch runs, e.g. `n = 2` gives `[11, 22, ..., 99]`.
- `k = 9`: very few numbers exist, e.g. `n = 2` gives only `[90]`.
- `n = 2`: two-digit results, including numbers ending in `0` such as `10` for `k = 1`.
- `last + k > 9` or `last - k < 0`: that branch is simply not taken.
- `k` larger than 9 is not allowed by the constraints, but the bounds checks would handle it.
- Leading zeros are impossible because the search starts at `1..9`.
