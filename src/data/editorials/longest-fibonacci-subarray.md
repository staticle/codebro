Find the length of the longest contiguous subarray of positive integers in which every term from the third onward equals the sum of the two before it. Subarrays of length $1$ or $2$ are always Fibonacci, and $n$ is up to $10^5$. The trap is treating the property as global: checking every subarray is $O(n^2)$, and restarting a scan from scratch whenever the rule breaks throws away work the prefix already did.

## The key observation

The Fibonacci rule is local. A subarray ending at index $i$ has length at least $3$ and is Fibonacci exactly when the subarray ending at $i - 1$ was Fibonacci and `nums[i] == nums[i-1] + nums[i-2]`. So the longest Fibonacci subarray ending at each index can be updated from the previous index in $O(1)$.

## Approach

Track `f`, the length of the longest Fibonacci subarray ending at the current index, and `ans` over all indices. Seed both at $2$: any two adjacent elements form a valid subarray. At each $i \ge 2$, extend the run when the rule holds; otherwise the longest run ending at $i$ collapses to the pair $(i-1, i)$, which is length $2$.

```text
ans = 2
f = 2                       // longest Fibonacci subarray ending at previous index
for i in 2 .. n - 1:
    if nums[i] == nums[i-1] + nums[i-2]:
        f = f + 1
        ans = max(ans, f)
    else:
        f = 2
return ans
```

Correctness is an invariant on `f`: after processing index $i$, `f` equals the length of the longest Fibonacci subarray ending exactly at $i$. If the rule holds at $i$, every Fibonacci subarray ending at $i - 1$ extends by one — the only new constraint is the triple $(i-2, i-1, i)$, which just passed — so the length grows by exactly $1$. If it fails, no Fibonacci subarray of length $3$ or more can end at $i$, since that would require the rule, and the best remaining is the always-valid pair, length $2$. `ans` is the maximum over all ending positions, seeded with $2$ because $n \ge 3$ guarantees at least one pair.

## Complexity

- **Time:** $O(n)$ — one pass, constant work per index.
- **Space:** $O(1)$.

## Edge cases

- `[1000000000, 1000000000, 1000000000]` gives $2$: the rule fails since $10^9 \ne 2 \cdot 10^9$.
- Sums reach $2 \cdot 10^9$, so fixed-width languages need $64$-bit integers for the comparison.
- Runs of `1`s cap at length $2$ because $1 + 1 = 2 \ne 1$.
- `[1,1,1,1,2,3,5,1]` gives $5$: the run `1,1,2,3,5` starts after two resets of `f`.
- The trailing `1` resets `f` to $2$ but never lowers `ans`.