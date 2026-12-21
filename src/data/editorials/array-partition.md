Given `2n` integers, group them into `n` pairs and maximize the sum of each pair's minimum. The array has at most `2 * 10^4` elements, and values may be negative. The naive trap is enumerating pairings - there are $(2n-1)!!$ of them - or pairing greedily by largest values, which wastes big numbers as the minimum of a pair. The decisive structure is that only the smaller element of each pair is paid for, so every element that is not a minimum should be as close above a minimum as possible.

## Approach

1. Sort `nums` ascending.
2. Pair adjacent elements: `(a0, a1), (a2, a3), ...`.
3. Sum the elements at even indices, `a0 + a2 + ... + a(2n-2)`.

```text
arrayPairSum(nums):
    sort(nums)
    ans = 0
    for i = 0, 2, 4, ..., nums.length-2:
        ans += nums[i]
    return ans
```

Exchange argument: write the sorted values as $a_0 \le a_1 \le \cdots \le a_{2n-1}$. Consider any pairing. Suppose $a_0$ is paired with $a_j$ and $a_1$ with $a_k$. Replace those two pairs with $(a_0, a_1)$ and $(a_j, a_k)$. The old contribution was $a_0 + \min(a_j, a_k)$, while the new one is $a_0 + a_1$; since $a_j, a_k \ge a_1$, the new contribution is at least as large. So some optimal pairing pairs $a_0$ with $a_1$. Removing that pair leaves the same problem on the remaining sorted elements, and induction gives the adjacent pairing as optimal, with value $a_0 + a_2 + \cdots$.

## Complexity

- **Time:** `O(n log n)` - dominated by the sort; the scan is linear.
- **Space:** `O(1)` beyond the sort's own storage (`O(log n)` for a typical in-place sort).

## Edge cases

- `n = 1`: the answer is the smaller of the two elements.
- Negative values: sorting still works, e.g. `[-2, -1]` gives `-2`.
- Duplicates: adjacent equal values pair harmlessly.
- Mixed signs: the exchange argument only uses the sorted order, so it applies unchanged.
- All equal: every pairing has the same sum.
