We must send exactly half of the `2n` interviewees to city A and half to city B, paying `costs[i][0]` or `costs[i][1]` respectively, and minimize the total. With up to 100 people, enumerating all $\binom{2n}{n}$ assignments is hopeless (about $10^{29}$ for $n = 50$), and a DP over how many people have been sent to A is $O(n^2)$ - correct but more machinery than the problem needs. The reference solves it by sorting with a clever key.

## The key observation

Imagine everyone flies to B first, paying $\sum costs[i][1]$. Moving person `i` to A changes the total by `costs[i][0] - costs[i][1]`. We must move exactly `n` people, so we should move the `n` people whose switch saves the most - that is, the `n` smallest differences `a - b`.

## Approach

1. Sort `costs` by `a - b` ascending.
2. Send the first `n` (smallest differences) to A and the last `n` to B.
3. Sum `costs[i][0]` for `i < n` and `costs[i][1]` for `i >= n`.

```text
sort costs by (costs[i][0] - costs[i][1])
n = len(costs) / 2
ans = 0
for i in 0..n-1:
    ans += costs[i][0] + costs[i + n][1]
return ans
```

An exchange argument shows why the sorted split is optimal. Take any assignment that sends some person `i` to B and some person `j` to A with `(a[i] - b[i]) > (a[j] - b[j])`. Swapping their cities changes the total by `(a[j] - b[j]) - (a[i] - b[i]) < 0`, so the swap does not increase the cost. Repeating this removes every inversion, so starting from any optimal assignment we reach one where the A-set is the `n` smallest differences, without ever increasing the cost - that is exactly the assignment the algorithm builds. Its cost is therefore optimal.

## Complexity

- **Time:** $O(n \log n)$ for the sort, then a linear sum over `n` people.
- **Space:** $O(1)$ extra beyond the input (the sort is in place); $O(n)$ if a copy is sorted.

## Edge cases

- Both costs equal for everyone: all differences are $0$, any split is optimal, and the answer is $n \cdot cost$.
- Every `a` cheaper than every `b`: exactly `n` people still must go to B, and the algorithm picks the `n` least painful - the largest differences.
- Ties in `a - b`: any order among equal differences yields the same total.
- `n = 1` (two people): one goes to each city, and sorting puts the cheaper-to-A person first.
- Costs up to 1000 and 100 people: the maximum total is $10^5$, safely inside a 32-bit integer.
