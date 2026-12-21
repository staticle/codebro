You are given `n` unique binary strings, each of length `n`. Return **any** binary string of length `n` that is not among them. Since there are `2^n` possible strings and only `n` are given, an answer always exists; `n` is at most 16.

The naive trap is to enumerate all `2^n` candidates and test each against the list - correct, but `O(2^n * n^2)` work and easy to get wrong. Another trap is to assume the answer must be the bitwise complement of some input, which is not required.

## The key observation

Each string has between `0` and `n` ones - that is `n + 1` possible counts for only `n` strings. By pigeonhole, some count `i` is missing. Any string with exactly `i` ones is then guaranteed to be absent, without comparing it against the inputs at all.

## Approach

Build a bitmask of the counts that occur: for each input string, count its ones and set bit `cnt`. Then scan `i` from 0 upward for the first unset bit and return a string with exactly `i` ones - for instance `i` ones followed by `n - i` zeros. The first unset bit is at most `n`, so the result has the right length.

```text
mask = 0
for x in nums:
    mask |= 1 << (count of '1' in x)
i = 0
while (mask >> i) & 1:
    i += 1
return '1' * i + '0' * (n - i)
```

Invariant: bit `c` of `mask` is set exactly when some input string contains `c` ones. The loop stops at the smallest `i` for which no input has `i` ones, and the constructed string has exactly `i` ones - so it cannot equal any input. At most `n` of the `n + 1` positions `0..n` can be set, so the loop always stops with `i <= n`.

A different route to the same guarantee is Cantor's diagonal: flip the `i`-th character of `nums[i]`. The result differs from every input at its own index, needing `O(1)` extra space and one character read per string.

## Complexity

- **Time:** `O(n^2)` - counting ones in `n` strings of length `n`; the mask scan is `O(n)`.
- **Space:** `O(1)` beyond the output - one integer.

## Edge cases

- `n = 1`: the single input is `"0"` or `"1"`; the answer is the other one.
- Inputs sharing a popcount, e.g. `["01", "10"]`: that count is set once, and a missing count is still found (here 0, returning `"00"`).
- A missing count always exists - there are more counts than strings.
- The result may start with zeros; it is a binary string, not a number.
