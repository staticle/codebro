Paint nonzero digits, where digit `i+1` costs `cost[i]`, so that the total cost is exactly `target`, and return the largest resulting integer as a string (or `"0"` if impossible). Two objectives interact: a number with more digits is always larger (no zeros are allowed, so there is no leading-zero complication), and among equal lengths the lexicographically largest arrangement wins - which is just the digits sorted in descending order. The traps are greedily grabbing the cheapest digit (exact-cost leftovers can make it infeasible or suboptimal), and returning a numeric type: with `target` up to 5000 the answer can have thousands of digits.

## Approach

This is a complete knapsack that maximizes the number of digits for an exact cost, followed by a reconstruction:

- `f[i][j]` = maximum digit count using only digits `1..i` with total cost exactly `j`; `f[0][0] = 0`, everything else `-infinity`.
- For digit `i` with cost `c`, process `j` from 0 to `target`: either skip digit `i` (`f[i-1][j]`) or use one more `i` (`f[i][j-c] + 1`), keeping the larger. `g[i][j]` records the previous cost of the chosen transition (`j` when skipped, `j-c` when used).
- If `f[9][target] < 0`, no exact-cost number exists: return `"0"`.
- Walk back from `(9, target)`: if `g[i][j] == j`, digit `i` was not used, so decrement `i`; otherwise append `i` and set `j = g[i][j]`.

```text
f[0][0] = 0, all other f = -infinity
for i = 1 .. 9:
    c = cost[i-1]
    for j = 0 .. target:
        if j < c or f[i][j-c] + 1 < f[i-1][j]:
            f[i][j] = f[i-1][j]; g[i][j] = j
        else:
            f[i][j] = f[i][j-c] + 1; g[i][j] = j - c

if f[9][target] < 0: return "0"

ans = ""
i = 9; j = target
while i > 0:
    if g[i][j] == j:
        i -= 1
    else:
        ans += str(i)
        j = g[i][j]
return ans
```

`f` obeys the standard complete-knapsack recurrence: a solution either uses no digit `i` - a solution over `1..i-1` - or uses at least one, and removing one leaves a solution over `1..i` with cost `j-c`. By induction `f[i][j]` is the exact maximum digit count, so `f[9][target] >= 0` means an exact-cost multiset exists. Reconstruction follows `g`, subtracting exactly `c` per emitted digit, so the cost stays exact and exactly `f[9][target]` digits are produced - the maximum length. Digits are emitted for `i` from 9 downwards, so the string is non-increasing, the largest permutation of that multiset. Since the DP only skips a digit when skipping is *strictly* better, each step takes the largest digit still compatible with an optimal length, making the result lexicographically largest among maximum-length numbers, and any shorter number is smaller.

## Complexity

- **Time:** $O(9 \cdot target)$ - each state has an $O(1)$ transition.
- **Space:** $O(9 \cdot target)$ for `f` and `g`.

## Edge cases

- No exact-cost combination: returns `"0"`.
- `target` smaller than every cost: returns `"0"`.
- A single digit fits exactly: e.g. `cost[8] == target` gives `"9"`.
- A digit costs 1: it repeats `target` times, a very long string.
- Equal costs: the tie-break favors the larger digit, and reconstruction starts from 9.
- Build the answer in a list and join it to avoid quadratic string concatenation for lengths in the thousands.
