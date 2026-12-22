Given a positive integer `n`, return the list `[1, 2, ..., 10^n - 1]` - every positive decimal number with at most `n` digits, in increasing order. The reference entry point is deceptively simple: Python returns `list(range(1, 10**n))` and C++ fills a vector of size `pow(10, n) - 1` with `iota`. The trap is that `10^n` does not fit in a 32-bit integer once `n >= 10`, and the original interview question is about printing arbitrarily large numbers, where no built-in integer type is wide enough at all. The reference therefore also ships a `print` helper that enumerates digit strings by depth-first search, which works for any `n` that fits in memory.

## Approach

For the ordinary case, build the range directly: the numbers with at most `n` digits are exactly the integers in `[1, 10^n)`, so `range(1, 10**n)` (or `iota` over `10^n - 1` slots starting at 1) is the whole answer, already in order.

For the big-number variant, treat each number as a string of digits. Enumerate lengths `L` from 1 to `n`. For each length, run a DFS that fills positions `0..L-1`: the first digit may be `1..9` (a leading zero would make it a shorter number, already emitted), and every later digit may be `0..9`. At depth `L`, emit the collected string. This never computes `10^n`.

```text
ans = []
for L in 1..n:
    dfs(position = 0, length = L)

dfs(i, L):
    if i == L:
        emit the string built so far
        return
    first = 1 if i == 0 else 0
    for d in first..9:
        append digit d
        dfs(i + 1, L)
        pop digit d
```

Correctness: every integer in `[1, 10^n)` has a unique decimal representation with no leading zero and at most `n` digits, so the range version emits each exactly once. In the DFS, a string of length `L` with a nonzero first digit represents exactly one `L`-digit number; fixing the length and then each digit yields each such number exactly once, and iterating `L` from 1 to `n` covers all lengths. Within a length the order is increasing because digits are tried in increasing order, and shorter lengths come first.

## Complexity

- **Time:** $O(10^n)$ - the output itself has $10^n - 1$ entries, and the DFS visits one node per emitted number plus its prefixes.
- **Space:** $O(10^n)$ for the output (the DFS stack is $O(n)$ beyond it).

## Edge cases

- `n = 1`: returns `1..9`.
- `n = 9`: `10^9 - 1` still fits in a signed 32-bit integer, but the output is enormous.
- `n >= 10`: `pow(10, n)` overflows 32-bit `int` in C++; use 64-bit arithmetic or the string DFS.
- Very large `n`: only the DFS variant is viable, and memory becomes the limit long before arithmetic does.
- `n = 0` is excluded by the statement; the range version would return an empty list.
