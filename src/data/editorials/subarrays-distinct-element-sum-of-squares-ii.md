Now the array can have $10^5$ elements, so enumerating every subarray - the $O(n^2)$ approach that works for the small version - is too slow. We need the sum of squared distinct counts over all subarrays without ever materializing them. The standard trick is to sweep the right endpoint and maintain, for every left endpoint, the distinct count of the subarray it defines; the only operation needed is "add 1 to a range of left endpoints", which a lazy segment tree can do in $O(\log n)$ while tracking both the sum and the sum of squares.

## The key observation

Let $c_j$ be the number of distinct values in `nums[j..r]` for the current right endpoint $r$. When $r$ advances to a new value $x$, the window `nums[j..r-1]` gains a new distinct value exactly when $x$ does not already occur in it - that is, when $j$ is strictly greater than the last occurrence $p$ of $x$. So a single range-add of 1 on `[p+1, r]` updates every $c_j$ correctly (the new left endpoint $j = r$ starts at 0 and becomes 1). After the update, the root of the tree stores the sum of $c_j^2$ over all subarrays ending at $r$; adding that to the answer for every $r$ counts each subarray exactly once.

## Approach

Build a lazy segment tree over the $n$ left endpoints, initially all zero. For each node keep `sum` ($\sum c_j$), `sumSq` ($\sum c_j^2$) and a lazy addition. Applying an add of $v$ to a node covering `len` positions uses the identity $(c+v)^2 = c^2 + 2vc + v^2$:

```text
apply(node, v):
    sumSq += 2*v*sum + v*v*len
    sum   += v*len
    lazy  += v

for i from 0 to n-1:
    p = last occurrence of nums[i], or -1
    range_add(p+1, i, 1)
    last[nums[i]] = i
    ans = (ans + root.sumSq) mod 1e9+7
```

Push the lazy value down before descending and pull the children's `sum` and `sumSq` back up afterwards.

The invariant is that after processing index $i$, $c_j$ equals the distinct count of `nums[j..i]` for every $j \le i$. It holds initially (empty windows). The induction step uses the fact that $x$ occurs in `nums[j..i-1]` iff $j \le p$, where $p$ is its previous position, so the range `[p+1, i]` is exactly the set of windows that must grow. The `apply` identity guarantees the tree always stores the true sum and sum of squares under accumulated additions, so the root is the exact total for that right endpoint.

## Complexity

- **Time:** `O(n log n)` - one range update and one root read per element.
- **Space:** `O(n)` - the segment tree over left endpoints.

## Edge cases

- All elements equal: every subarray has distinct count 1, and the answer is $n(n+1)/2$.
- A value appearing for the first time uses $p = -1$, so the whole prefix `[0, i]` is incremented.
- A repeat at $j$: only windows starting after the previous occurrence grow, which is exactly `[p+1, i]`.
- `n = 1`: one subarray with count 1.
- Values up to $10^5$ are stored in a last-occurrence map; the totals fit in 64-bit integers before the final modulo.
