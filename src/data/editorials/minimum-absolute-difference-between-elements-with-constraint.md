Minimize $|nums[i] - nums[j]|$ over pairs with $|i - j| \ge x$. With $n \le 10^5$, comparing all pairs is $O(n^2)$ - the trap - and comparing only adjacent indices ignores the distance constraint.

## The key observation

Scan $i$ left to right. At $i$, every $j \le i - x$ is eligible, and that eligible set only grows: exactly one value enters when $i$ increments, namely $nums[i-x]$. In a sorted container, the value closest to $nums[i]$ is either its predecessor or its successor at the lower-bound position, so each $i$ costs one binary search.

## Approach

Maintain the eligible values in a sorted container (a multiset in the C++ reference, a sorted list in Python), insert `nums[i-x]` before querying index `i`, and check both neighbors of the lower bound.

```text
ans = infinity
s = empty sorted container
for i = x .. n-1:
    insert nums[i-x] into s
    p = lower_bound(s, nums[i])
    if p exists:
        ans = min(ans, *p - nums[i])
    if p has a predecessor:
        ans = min(ans, nums[i] - *prev(p))
return ans
```

For each $i$, the container holds exactly $\{nums[j] : j \le i - x\}$, all valid partners on the left. The closest element to a query in a sorted set is the predecessor or successor of its lower bound: every other element is at least as far on one side. Every valid pair $(j, i)$ is considered at step $i$ because $j \le i - x$, so the minimum is exact.

## Complexity

- **Time:** $O(n \log n)$ with a balanced BST or multiset; the Python sorted-list insertion shifts elements, making it $O(n^2)$ worst case.
- **Space:** $O(n)$ for the container.

## Edge cases

- $x = 0$: every pair is allowed; the first query finds its own value inserted, answer $0$.
- $x = n - 1$: only the endpoints are eligible, answer $|nums[0] - nums[n-1]|$.
- $n = 1$: answer $0$.
- Duplicate values: difference $0$ as soon as a duplicate is eligible.
- `ans` is never left infinite for $x \le n-1$, since the sole eligible pair still gets checked.
- The container must hold only indices $\le i - x$; binary searching the full array would allow too-close indices.
