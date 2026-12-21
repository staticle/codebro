We count arrays of length `n` over `[1, m]` with exactly `k` adjacent indices where $(a_i a_{i+1} - a_i - a_{i+1})$ is even. At $n \le 750$ and $m \le 1000$, enumerating arrays is out of the question. The trap is to DP over the actual values: the expression looks value-dependent, but it collapses to a parity condition.

## The key observation

Rewrite the expression: $ab - a - b = (a-1)(b-1) - 1$. It is even exactly when $(a-1)(b-1)$ is odd, which happens exactly when both $a$ and $b$ are even. So an index is counted precisely when both of its elements are even, and only the parity of each element matters. There are `m // 2` even choices and the rest are odd.

## Approach

DP over positions with two state dimensions: how many counted indices remain, and the parity of the last chosen element. `dfs(i, j, k)` processes position `i` with `j` counted indices still needed and previous parity `k`. Choosing an odd value (there are `cnt1`) never counts an index, so it calls `dfs(i+1, j, 1)`. Choosing an even value (there are `cnt0`) counts an index only if the previous element was even, so it calls `dfs(i+1, j - (k == 0 ? 1 : 0), 0)`. Starting with a virtual odd predecessor makes the first position count nothing. Base: `j < 0` is 0, and after the last position return 1 iff `j == 0`.

```text
cnt0 = m // 2
cnt1 = m - cnt0

dfs(i, j, k):          # k = parity of previous element (1 = odd)
    if j < 0: return 0
    if i >= n: return 1 if j == 0 else 0
    return (
        cnt1 * dfs(i + 1, j, 1)
        + cnt0 * dfs(i + 1, j - (k & 1 ^ 1), 0)
    ) % mod

return dfs(0, k, 1)
```

Fix a prefix; the state records everything the future needs: the remaining quota and whether the last element is even, since only an even last element can make the next index count. Appending an odd element can never create a counted index (both elements must be even), and appending an even one creates exactly one when the previous was even - which is the `k & 1 ^ 1` term, equal to 1 exactly when `k = 0`. The two branches cover all values, weighted by their multiplicities, so by induction the recursion counts exactly the valid arrays.

## Complexity

- **Time:** `O(n k)` - at most `n (k+1) 2` states, each with two transitions.
- **Space:** `O(n k)` for the memo, or `O(k)` with rolling rows.

## Edge cases

- `n = 1`: there are no adjacent indices, so with the allowed `k = 0` the answer is `m`.
- `m = 1`: only the odd value 1 exists, so the answer is `1` for `k = 0` and `0` otherwise.
- `k = n - 1`: every adjacent pair must be even-even, so all elements must be even.
- `k = 0`: only parity changes avoid counting, handled by the `j < 0` guard.
- Overshooting the quota is pruned immediately by returning 0.
