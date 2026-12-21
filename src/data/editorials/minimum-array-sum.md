Given `nums`, an integer `k`, and limits `op1`, `op2`, each index may be halved (rounding up) at most once and decremented by `k` (only when the value is at least `k`) at most once; both may hit the same index. Minimize the total sum. The tempting move is greedy - apply each operation where it saves the most - but the two operations interact, and applying one changes the saving of the other.

## The key observation

For a single value `x` with both operations available, order matters: `ceil(x / 2) - k` is not equal to `ceil((x - k) / 2)` in general. For `x = 19, k = 3` the first is `10 - 3 = 7` while the second is `ceil(16 / 2) = 8`. So the best treatment of an element depends on how many operations of each type remain, which points to a dynamic program over the prefix and the remaining counts rather than a greedy choice.

## Approach

- `f[i][j][q]` = minimum sum of the first `i` elements using at most `j` halvings and `q` subtractions.
- Base: `f[0][0][0] = 0`, all other entries infinity.
- For element `x`, start from the no-operation value `f[i-1][j][q] + x`, then improve with the four options:
  - halve: `f[i-1][j-1][q] + ceil(x / 2)`;
  - subtract, if `x >= k`: `f[i-1][j][q-1] + x - k`;
  - halve then subtract, if `ceil(x / 2) >= k`;
  - subtract then halve, if `x >= k`.
- The answer is the minimum over all `f[n][j][q]`, since operations are optional.

```text
f[0][0][0] = 0, everything else = infinity
for i = 1..n, x = nums[i-1]:
    for j = 0..op1, q = 0..op2:
        f[i][j][q] = f[i-1][j][q] + x
        if j > 0:
            f[i][j][q] = min(f[i][j][q], f[i-1][j-1][q] + ceil(x / 2))
        if q > 0 and x >= k:
            f[i][j][q] = min(f[i][j][q], f[i-1][j][q-1] + x - k)
        if j > 0 and q > 0:
            y = ceil(x / 2)
            if y >= k:
                f[i][j][q] = min(f[i][j][q], f[i-1][j-1][q-1] + y - k)
            if x >= k:
                f[i][j][q] = min(f[i][j][q], f[i-1][j-1][q-1] + ceil((x - k) / 2))
return min over j, q of f[n][j][q]
```

The invariant is that `f[i][j][q]` is the optimum for the first `i` elements under the budget `(j, q)`. By induction on `i`: any legal sequence ends with one of five treatments of `x` - untouched, one operation, or both in one of two orders - and its prefix is budget-feasible, so each transition lower-bounds the true optimum from a correct prefix value. Every transition also corresponds to a real sequence of operations, so the table never underestimates. Taking the minimum over `j` and `q` matches "perform any number of operations".

## Complexity

- **Time:** `O(n * op1 * op2)` - one constant amount of work per state.
- **Space:** `O(n * op1 * op2)` as written; only row `i-1` is read, so a rolling array gives `O(op1 * op2)`.

## Edge cases

- `k = 0`: subtraction changes nothing; the DP still permits it but it never improves the answer.
- `op1 = 0` or `op2 = 0`: only the other operation's transitions fire.
- `x < k`: Operation 2 is illegal, alone and in the subtract-then-halve order.
- `x = 0`: halving keeps it at `0`.
- Skipping an available operation can be optimal; the final minimum over budgets covers that.
