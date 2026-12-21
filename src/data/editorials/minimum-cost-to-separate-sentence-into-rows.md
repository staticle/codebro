A sentence of at most 5000 characters must be cut at spaces into rows of at most `k` characters, and every row except the last pays `(k - length)^2`; minimize the total. Enumerating every set of break positions is exponential, and packing each row as full as possible is not optimal either: with word lengths `[2, 1, 1, 3]` and `k = 4`, greedy makes the first row exactly full but leaves a one-word middle row, paying `0 + 9 = 9`, while `"2" | "1 1" | "3"` pays `4 + 1 = 5`. A DP over the first word of each row fixes this.

## The key observation

The last row is free, so if the remaining suffix fits in one row the cost is 0 and there is nothing to decide. Otherwise the only choice is where the current row ends, and the cost of a row depends only on its total length - which prefix sums of word lengths give in `O(1)`.

## Approach

- Split the sentence into words and build prefix sums `s`, where `s[i]` is the total length of the first `i` words.
- A row containing words `i .. j-1` has length `m = s[j] - s[i] + (j - i - 1)`: the words plus one space between each adjacent pair.
- Define `dfs(i)` as the minimum cost for words `i .. n-1`, memoized.
- If the whole suffix `i .. n-1` fits in one row (`s[n] - s[i] + n - i - 1 <= k`), return 0 - it is the last row.
- Otherwise try every `j > i` while `m <= k`, paying `(k - m)^2 + dfs(j)`, and keep the minimum.

```text
s = prefix sums of word lengths
dfs(i):
    if s[n] - s[i] + n - i - 1 <= k: return 0
    best = infinity
    for j = i + 1; j < n and s[j] - s[i] + j - i - 1 <= k; j++:
        m = s[j] - s[i] + j - i - 1
        best = min(best, (k - m)^2 + dfs(j))
    return best
return dfs(0)
```

`dfs(i)` is the optimal cost for the suffix, by induction: an optimal layout either puts the whole suffix in the last row - cost 0, exactly the base case - or its first row contains words `i .. j-1` for some feasible `j`, paying `(k - m)^2` plus an optimal layout of the rest, which the hypothesis says `dfs(j)` provides. The loop tries every feasible `j`, so the minimum is exact. The base case is safe because a longer last row never costs more: splitting a suffix that fits can only add a non-negative row cost.

## Complexity

- **Time:** `O(n^2)` - at most `n` states, each scanning at most `n` next breakpoints.
- **Space:** `O(n)` for the prefix sums, memo, and recursion depth.

## Edge cases

- One word, or any sentence that fits in a row: `dfs(0)` hits the base case and returns 0.
- A word of length exactly `k`: it fits alone, and the row length formula counts no trailing space.
- Spaces are counted once between words; rows never begin or end with a space.
- `k` larger than the whole sentence: everything is one free row.
- Very short words with small `k`: the inner loop stops at the first row that overflows.
