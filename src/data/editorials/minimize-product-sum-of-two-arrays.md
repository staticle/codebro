Given two arrays of the same length, reorder only `nums1` to minimize $\sum a_i b_i$. The naive trap is guessing a greedy matching by eye or trying permutations - neither scales - but the objective has a classical exchange structure. The constraint that matters is that any two elements can be paired, so the question is purely about how to match values.

## The key observation

If $a \le b$ and $c \le d$, then pairing in the same order costs $ac + bd$, while crossing them costs $ad + bc$, and $ac + bd - (ad + bc) = (b - a)(d - c) \ge 0$. So crossing - the larger of one array with the smaller of the other - is never worse. Repeating the exchange removes every same-order pair, leaving `nums1` ascending matched with `nums2` descending.

## Approach

Sort `nums1` ascending and `nums2` descending, then take the dot product of the two sorted arrays. The exchange argument shows no matching can beat this one, and it is a valid matching, so it is optimal.

```text
sort nums1 ascending
sort nums2 descending
return sum(nums1[i] * nums2[i] for i in 0..n-1)
```

Consider an optimal matching. If it contains two pairs $(a, c)$ and $(b, d)$ with $a \le b$ and $c \le d$, swapping the partners to $(a, d)$ and $(b, c)$ does not increase the total by the identity above, and the two pairs become crossed. Applying this swap until no same-order pair remains yields a matching of sorted-ascending with sorted-descending at no greater cost. Hence the fully crossed pairing is optimal, and sorting both arrays and multiplying position by position realizes exactly that pairing.

## Complexity

- **Time:** $O(n \log n)$ - dominated by the two sorts.
- **Space:** $O(1)$ extra beyond the in-place sorts (or $O(\log n)$ stack for a typical comparison sort).

## Edge cases

- `n = 1`: the single product is the answer.
- All elements equal: every matching gives the same sum.
- Duplicates: the exchange argument still holds; equal values change nothing.
- Values are limited to $100$, so a counting sort would make this $O(n)$ - unnecessary for the constraints, but the argument does not depend on it.
- The exchange identity only needs the two inequalities, so it holds for negative values as well, even though the constraints keep inputs positive.
