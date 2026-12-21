Enumerate every permutation of `1..n` in which adjacent values have different parity, in lexicographic order. `n <= 10`, so `10! = 3.6M` leaves is at most a few seconds of work, and the parity condition prunes hard - for `n = 10` only `2 * 5! * 5! = 28800` permutations are alternating. The traps are generating everything and sorting afterwards, and forgetting that `n = 1` is vacuously alternating.

## Approach

A standard used-array DFS with the parity check at each append: try `j = 1..n` in increasing order, skip used values, and require `i == 0` or `t[-1] % 2 != j % 2`.

```text
ans = []; t = []; used = [False] * (n + 1)
dfs(i):
    if i == n: ans.append(copy(t)); return
    for j in 1..n:
        if not used[j] and (i == 0 or t[-1] % 2 != j % 2):
            t.append(j); used[j] = True
            dfs(i + 1)
            used[j] = False; t.pop()
dfs(0)
return ans
```

`used` guarantees `t` holds distinct values from `1..n`, and at depth `n` it holds all of them - a permutation. The parity test at every append is exactly the alternating condition, so every emitted list is valid. Conversely, any valid permutation is reached by following its own elements as choices, so nothing is missed. Lexicographic order follows because candidates are tried in increasing order at each depth, and pre-order traversal of such a tree visits fixed-length sequences in lexicographic order.

## Complexity

- **Time:** `O(n * P)`, where `P` is the number of valid permutations (copying each at the leaf) - at most `O(n * n!)`.
- **Space:** `O(n)` for the recursion and `used`, plus the output.

## Edge cases

- `n = 1`: `[[1]]` - there is no adjacent pair, so the condition holds vacuously.
- `n = 2`: both permutations are valid.
- `n = 3`: only `[1,2,3]` and `[3,2,1]`.
- `n = 10`: five odds and five evens, the largest output.
- Odd `n`: one parity class has an extra element, which must sit at an end of any alternating arrangement.
