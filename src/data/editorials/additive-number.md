An additive number is a digit string that can be split into at least three numbers where every number after the first two is the sum of the two before it. No number may have a leading zero unless it is exactly `0`. The length bound (35) is the constraint that matters: once the first two numbers are chosen, every following number is forced, so trying all splits for the first two is affordable. The trap is assuming the numbers have equal lengths or deciding the split greedily - `199100199` is `1, 99, 100, 199`, where `99` is two digits while the next numbers are three.

## Approach

Enumerate the end of the first number `i` (from `1` to `n-2`) and the end of the second `j` (from `i+1` to `n-1`), so at least one digit remains for a third number.

- Reject a split if the first number has length greater than one and starts with `0`, or the second does. A bare `0` is allowed.
- Parse `a = num[:i]` and `b = num[i:j]`, then search the remainder with `dfs(a, b, rest)`.
- In the search, an empty remainder means the sequence is complete. If `a + b > 0` and `rest` starts with `0`, no valid next number can begin there, so fail immediately.
- Otherwise try every prefix length `p` of `rest`. When `int(rest[:p]) == a + b`, recurse with `(b, a + b, rest[p:])` and stop on the first success.
- If no split of the first two numbers succeeds, return false.

```text
for i in 1 .. n-2:
    for j in i+1 .. n-1:
        skip if num[:i] or num[i:j] has a leading zero
        if dfs(int(num[:i]), int(num[i:j]), num[j:]): return true
return false

dfs(a, b, rest):
    if rest is empty: return true
    if a + b > 0 and rest[0] == '0': return false
    for p in 1 .. len(rest):
        if int(rest[:p]) == a + b and dfs(b, a + b, rest[p:]): return true
    return false
```

The first two numbers fully determine the sequence, so the search only has to discover how many digits the next sum occupies. Trying every prefix length covers that choice, and the recursive call applies the same argument to the shorter remainder. The leading-zero guards remove exactly the sequences the statement forbids, and the outer double loop visits every possible pair of starting numbers, so returning true means a witness was found and returning false means none exists.

## Complexity

- **Time:** `O(n^5)` in the worst case - `O(n^2)` starting splits, each search has `O(n)` levels, and each level scans `O(n)` prefix lengths costing `O(n)` to parse. With `n <= 35` this is small, and once leading zeros are excluded `a + b` matches at most one prefix length.
- **Space:** `O(n)` for the recursion and the remainder slices.

## Edge cases

- `"0"` or `"12"`: fewer than three numbers, so false.
- `"000"`: true, because `0 + 0 = 0`.
- `"1023"`: false - the only zero-containing split is `1, 0, 23`, and `1 + 0 != 23`.
- A second number like `02`: rejected by the leading-zero check, even though the digits might otherwise line up.
- Very long numbers: Python integers are unbounded, while the C++ reference caps each number at 19 digits so it fits in `long long` - that cap is the answer to the overflow follow-up.
- A sum that is a prefix of a longer number, such as `1, 1, 2` in `"112"`: the exact-length match finishes the string and returns true.
