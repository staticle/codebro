Count ordered tuples `(a, b, c, d)` of elements of `nums` with `a * b == c * d`. The array is up to 1000 distinct positive integers, and the naive trap is four nested loops: $O(n^4) \approx 10^{12}$ pair checks. A second trap is counting equal-product pairs but forgetting the ordering factor, or worrying that two pairs with the same product might share an element.

## The key observation

Group unordered pairs by their product. If a product occurs $v$ times, every choice of two of those pairs gives one equality $a \cdot b = c \cdot d$. Because all values are distinct, the two pairs are automatically disjoint: if they shared a value $x$, then $x \cdot y = x \cdot z$ would force $y = z$, contradicting distinctness. Each pair-of-pairs produces 8 ordered tuples - 2 orders inside the first pair, 2 inside the second, and 2 ways to decide which pair plays $(a, b)$ - so the answer is $8 \sum_v \binom{v}{2}$.

## Approach

- Iterate all index pairs $j < i$ and compute `x = nums[i] * nums[j]`.
- Increment a hash-map counter for `x`.
- After the double loop, for every count $v$, add $v(v-1)/2$ to the answer.
- Multiply the total by 8 and return it.

```text
cnt = empty map
for i in 1 .. n-1:
    for j in 0 .. i-1:
        cnt[nums[i] * nums[j]] += 1

ans = 0
for v in cnt.values():
    ans += v * (v - 1) / 2
return ans * 8
```

Every valid ordered tuple has $a \cdot b = c \cdot d$, so its two sides form a pair of unordered pairs sharing a product. Conversely, any two distinct pairs with the same product consist of four distinct values and generate exactly 8 ordered tuples, all valid. This correspondence is a bijection: a tuple determines its product and its partition into two pairs, and each unordered pair-of-pairs is counted once by $\binom{v}{2}$; the 8 orderings of the fixed pair-of-pairs are exactly the tuples that map back to it. No tuple is counted twice because its two pairs are unordered in the count but the 8 orderings are distinct. Summing over products covers all tuples, since each tuple has exactly one product.

## Complexity

- **Time:** $O(n^2)$ - one pass over all index pairs, then over the distinct products.
- **Space:** $O(n^2)$ for the product counts in the worst case, when every pair has a different product.

## Edge cases

- Fewer than 4 elements: fewer than two pairs exist, answer 0.
- All pair products distinct: every count is 1, answer 0.
- Several products with several pairs each: contributions add independently.
- Pair product up to $10^8$: fits in a 32-bit integer, but the answer can be much larger, so accumulate in a 64-bit integer.
- The same value cannot appear twice in a pair because the array has distinct elements.
