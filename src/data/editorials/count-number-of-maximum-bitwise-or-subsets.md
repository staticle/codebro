Given an array of up to 16 positive integers, count the non-empty subsets whose bitwise OR equals the maximum OR achievable by any subset. Two subsets are different when they choose different indices, so duplicate values still count separately. The naive trap is to assume only the full array reaches the maximum (many subsets do), or to recompute each subset's OR from scratch when it can be carried along during the enumeration. The reference solution does exactly that with a DFS.

## The key observation

OR only sets bits, never clears them, so adding an element to a subset can only increase (or keep) its OR. Therefore the maximum possible OR is the OR of the whole array, computed once as `mx`. The problem reduces to counting subsets whose OR is exactly `mx`. The empty subset has OR 0, and since every element is at least 1, `mx > 0`, so the empty subset is never counted - no special case is needed.

## Approach

A DFS over indices carries the OR of the chosen elements. At index `i` with running value `t`, branch into skipping `nums[i]` (keep `t`) and taking it (`t | nums[i]`). At `i == n`, compare `t` with `mx` and increment the answer when they are equal.

```text
mx = OR of all elements
ans = 0
dfs(i, t):
    if i == n:
        if t == mx: ans += 1
        return
    dfs(i + 1, t)
    dfs(i + 1, t | nums[i])
dfs(0, 0)
return ans
```

Every subset corresponds to exactly one root-to-leaf path (a sequence of take/skip choices), and by induction `t` at a leaf is precisely the OR of that subset. So each subset with maximum OR is counted once, and no other subset is counted.

## Complexity

- **Time:** $O(2^n)$ - the recursion tree has $2^{n+1}-1$ nodes and each leaf does $O(1)$ work; $n \le 16$.
- **Space:** $O(n)$ for the recursion stack; the answer and `mx` are scalars.

## Edge cases

- $n = 1$: one non-empty subset, always counted, returns 1.
- All elements equal, e.g. `[2,2,2]`: every non-empty subset has OR 2, returns $2^3 - 1 = 7$.
- Elements whose bits are contained in another's: extra copies still multiply the count because indices differ.
- `mx` has several bits: a subset can reach it without containing every element.
- The empty subset is never counted since `mx > 0`.
