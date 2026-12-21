We may reorder `arr` freely and decrease elements, but never increase them, until the first element is exactly 1 and every adjacent pair differs by at most 1. Among all such arrays we want the largest possible element. With values up to $10^9$ and $n$ up to $10^5$, the answer cannot exceed $n$: starting from 1, each of the remaining $n-1$ positions can raise the value by at most 1. The naive traps are assuming the answer is always $n$, or forgetting that elements may only shrink - a value can never be raised to fill a gap.

## Approach

The reference sorts and then caps growth:

1. Sort `arr` ascending.
2. Set `arr[0] = 1` - the first element must be 1, and decreasing any value to it is always allowed.
3. For `i = 1..n-1`, set `arr[i] = min(arr[i], arr[i-1] + 1)`.
4. Return `arr[n-1]`.

After sorting, `arr[i] >= arr[i-1]`, so the only possible violation of the adjacency condition is a jump upward of more than 1; capping at `arr[i-1] + 1` fixes exactly that. The cap never raises an element, only lowers it, so it is a legal sequence of decrease operations.

```text
sort arr ascending
arr[0] = 1
for i = 1 to n - 1:
    arr[i] = min(arr[i], arr[i - 1] + 1)
return arr[n - 1]
```

The result is feasible: `arr[0] = 1`, and by induction `arr[i] >= arr[i-1]` (both `arr[i]` and `arr[i-1] + 1` are at least `arr[i-1]`) while `arr[i] <= arr[i-1] + 1`, so adjacent values differ by 0 or 1.

It is also optimal. Let `b` be any feasible array obtained from `arr`, sorted ascending. Then `b[0] = 1` and `b[i] <= b[i-1] + 1`, since the adjacency condition still holds after sorting. Also `b[i]` is at most the `i`-th smallest original value: sorting a permutation and decreasing elements can only lower each order statistic. By induction `b[i] <= g[i]` for the greedy result `g`: the base is `b[0] <= 1 = g[0]`, and `b[i] <= min(b[i-1] + 1, arr_sorted[i]) <= min(g[i-1] + 1, arr_sorted[i]) = g[i]`. Hence no feasible array has a larger maximum.

## Complexity

- **Time:** $O(n \log n)$ for sorting; the cap pass is $O(n)$.
- **Space:** $O(1)$ beyond the input array (the sort is in place).

## Edge cases

- `n = 1`: the single element is set to 1, which is the answer.
- All elements equal: after the first is set to 1, the cap lets the run grow by one per position.
- Already `[1, 2, ..., n]`: nothing is lowered and the answer is `n`.
- Huge values: they are capped quickly, so the answer is at most `n`.
- Duplicates: after capping they become equal or differ by one, both allowed.
- A first value larger than 1: it is simply decreased to 1.
