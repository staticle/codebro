Choose exactly three numbers from an array of up to $10^5$ positive integers whose sum is divisible by three, maximizing that sum, or returning 0 if no such triplet exists. The $O(n^3)$ enumeration of all triplets is far too slow at $10^{15}$ combinations, so the structure of the divisibility condition has to do the work.

## The key observation

Whether a sum is divisible by three depends only on the residues of the chosen numbers modulo 3, and there are only four residue patterns that sum to a multiple of three: $(0,0,0)$, $(1,1,1)$, $(2,2,2)$ and $(0,1,2)$. Within each residue class, the largest elements dominate, so bucketing the numbers by $x \bmod 3$ after sorting reduces the problem to picking at most three bucket maxima.

## Approach

Sort the array, split it into three buckets by remainder, then try every ordered pair of buckets. For a pair $(a, b)$, pop the largest element $x$ from bucket $a$ and $y$ from bucket $b$, compute the needed third residue $c = (3 - (a+b) \bmod 3) \bmod 3$, and peek at the largest remaining element of bucket $c$ without removing it; restore $y$ and $x$ afterwards so the next pair sees untouched buckets.

```text
sort nums ascending
for r in 0..2: g[r] = list of x in nums with x % 3 == r (ascending)
ans = 0
for a in 0..2 with g[a] nonempty:
    x = pop last element of g[a]
    for b in 0..2 with g[b] nonempty:
        y = pop last element of g[b]
        c = (3 - (a + b) % 3) % 3
        if g[c] nonempty:
            z = last element of g[c]
            ans = max(ans, x + y + z)
        push y back onto g[b]
    push x back onto g[a]
return ans
```

Because the array is sorted, each bucket is ascending, so the popped element is the bucket maximum. The reference always evaluates the optimal triplet for each residue pattern: when the three buckets are distinct, $x$, $y$ and the peeked $z$ are the three maxima; when $a = b$ with $c \ne a$, popping $x$ and $y$ leaves the second-largest of bucket $a$ as $y$'s replacement and the largest of $c$ as $z$; and when $a = b = c$, popping two elements leaves the third-largest on top, so the best same-bucket triplet (three largest) is exactly what gets scored. Since every pattern appears among the nine ordered $(a, b)$ pairs, no optimal triplet is missed. The answer starts at 0, which is safe as the "no triplet" sentinel because every element is at least 1, so any valid sum is at least 3.

## Complexity

- **Time:** $O(n \log n)$ for the sort; bucketing and the constant nine pair-triples add $O(n)$.
- **Space:** $O(n)$ for the three buckets.

## Edge cases

- No valid triplet exists (for example `[2, 1, 5]`): every pattern check fails and 0 is returned.
- All numbers share one residue: only the $(0,0,0)$ / $(1,1,1)$ / $(2,2,2)$ patterns can fire.
- Duplicates across buckets: distinct indices are guaranteed by popping before peeking.
- Exactly three elements: the single triplet is checked if its residues align.
- Sums reach $3 \times 10^5$, well within a 32-bit integer.