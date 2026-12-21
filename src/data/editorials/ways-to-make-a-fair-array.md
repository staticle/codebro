Remove exactly one element from `nums`; after the removal every later element shifts one index left, and the resulting array must have equal sums on even and odd indices. Count how many removal indices achieve that. With $n$ up to $10^5$, the naive trap is to rebuild and re-sum for each index, which is $O(n^2)$ and far too slow - or to forget that removal flips the parity of everything to its right and compare the original prefix sums without the flip, counting the wrong indices.

## The key observation

Removing index $i$ leaves elements before $i$ at their original parity but flips the parity of every element after $i$. So if we know the even/odd sums on each side of $i$, the new even sum is (left even) + (right odd) and the new odd sum is (left odd) + (right even).

## Approach

1. Compute $s = \sum nums$ and $r_0 = $ the sum of elements at even indices; set suffix sums $r = [r_0, s - r_0]$ and prefix sums $l = [0, 0]$.
2. For each index $i$ with value $x$:
3. Remove $x$ from the suffix: $r[i \bmod 2] \mathrel{-}= x$ - now $r$ describes indices strictly after $i$.
4. If $l[0] + r[1] == l[1] + r[0]$, the removal is fair; increment the count.
5. Add $x$ to the prefix: $l[i \bmod 2] \mathrel{+}= x$.

```text
s = sum(nums)
r = [sum of even-index elements, s - that]
l = [0, 0]
ans = 0
for i, x in nums:
    r[i % 2] -= x
    if l[0] + r[1] == l[1] + r[0]:
        ans += 1
    l[i % 2] += x
return ans
```

The invariant before processing $i$ is: $l[p]$ is the sum of elements at indices $j < i$ with $j \bmod 2 = p$, and $r[p]$ is the sum at indices $j \ge i$ with $j \bmod 2 = p$. Removing $x = nums[i]$ takes it out of $r$, leaving suffix sums over $j > i$ by original parity. In the shortened array an original index $j > i$ sits at $j - 1$, so its parity is flipped: original odd elements now land on even positions and vice versa. That is exactly the formula in step 4. Since every index is tested once against correctly maintained sums, the count is exact.

## Complexity

- **Time:** $O(n)$ - one pass with constant work per element.
- **Space:** $O(1)$ beyond the input - four running sums.

## Edge cases

- A single element: after removal the array is empty, both sums are 0, so it is fair - answer 1.
- `[1,1,1]`: all three removals work - answer 3.
- `[1,2,3]`: none work - answer 0.
- Even versus odd $n$: the parity-flip formula does not depend on the length.
- Large values: at most $10^5 \cdot 10^4 = 10^9$, which fits a 32-bit signed integer, but 64-bit is the safe choice in general.
