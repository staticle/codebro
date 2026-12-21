You must return every `k`-element subset of `{1, ..., n}`, in any order. The elements inside a combination are unordered, so `[1, 2]` and `[2, 1]` are the same combination and must appear once.

The naive trap is to generate all `2^n` subsets and filter by size - or worse, generate all permutations of each subset. Filtering is correct but does unnecessary work, and it still has to copy each kept subset. With `n = 20` the output alone can be `C(20, 10) = 184756` lists, so the enumeration should be proportional to the output.

## Approach

The reference solution is a depth-first search over the numbers `1..n`, deciding for each one whether it is in the current combination. It keeps one shared list `t` for the current choice and copies it only when a combination is complete:

- `dfs(i)`: `i` is the next candidate.
- If `len(t) == k`, copy `t` into the answer and return.
- If `i > n`, there are no candidates left, return.
- Otherwise branch twice: append `i`, `dfs(i + 1)`, pop `i`; then `dfs(i + 1)` without `i`.
- Start with `dfs(1)`.

```text
ans = []
t = []
dfs(i):
    if len(t) == k:
        ans.append(copy of t)
        return
    if i > n:
        return
    t.append(i)
    dfs(i + 1)
    t.pop()
    dfs(i + 1)
dfs(1)
return ans
```

The include branch is explored before the exclude branch, which is why the output comes out in lexicographic order - the problem does not require it, but it is a useful property.

Correctness: every root-to-leaf decision path assigns each number of `1..n` to "in" or "out", so a path of length `n` describes exactly one subset. The search records a path as soon as exactly `k` numbers are in, which is precisely the condition for being a valid combination. Conversely, any `k`-subset determines its include/exclude decisions for each number, so the DFS follows that path and records it. Two different subsets differ at some number, hence at some decision, so nothing is recorded twice.

## Complexity

- **Time:** `O(n * k + k * C(n, k))` - the `C(n, k)` results are each copied in `O(k)`; the remaining internal states are prefixes `(i, j)` with `j < k`, of which there are `O(n * k)`.
- **Space:** `O(k)` for the recursion depth and the shared list, plus `O(k * C(n, k))` for the output.

## Edge cases

- `k = n`: a single combination, `[1, ..., n]`.
- `k = 1`: the `n` singletons.
- `n = 1, k = 1`: `[[1]]`.
- Order of the answer is unspecified; the reference emits lexicographic order.
