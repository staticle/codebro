Given an even-length array `skill`, pair the players into `n / 2` teams of two so that every team's total skill is equal, and return the sum of each team's chemistry (the product of its two skills), or `-1` when no such division exists. The length can reach $10^5$, so any solution that enumerates pairings is hopeless: the number of perfect matchings is enormous. The reference solution instead sorts once and reads pairs from the two ends, which is $O(n \log n)$.

## The key observation

If every team must have the same total $t$, then in sorted order the weakest player must team with the strongest. Suppose the minimum $a$ is paired with $x$ and the maximum $b$ is paired with $y$, where $a \le y$ and $x \le b$. Both pairs sum to $t$, so $a + x = y + b$. But $a + x \le y + b$, with equality only when $a = y$ and $x = b$. Hence the min-max pair is forced in every valid division. Removing it leaves the same problem on the remaining players, so the whole pairing is forced: sorted element $i$ must pair with sorted element $n-1-i$.

## Approach

Sort `skill`. Set the target `t = skill[0] + skill[n-1]`, then walk two pointers inward. For each pair, if its sum differs from `t` the division is impossible and the answer is `-1`; otherwise add the product to the answer.

```text
sort(skill)
i, j = 0, n - 1
t = skill[i] + skill[j]
ans = 0
while i < j:
    if skill[i] + skill[j] != t:
        return -1
    ans += skill[i] * skill[j]
    i += 1
    j -= 1
return ans
```

After the $k$-th iteration the pairs outside the window have all been verified to sum to `t` and their chemistry has been accumulated. The exchange argument above shows that if any valid division exists it must consist exactly of these pairs, so a mismatch is a proof that no division exists rather than a bad guess. When the pointers meet, every one of the $n/2$ teams has been checked and the accumulated chemistry is the required sum. Products can be large - up to $1000 \cdot 1000 \cdot 5\cdot 10^4$ - so accumulation needs 64-bit arithmetic even though each factor fits easily.

## Complexity

- **Time:** $O(n \log n)$ - the sort dominates; the two-pointer scan is $O(n)$.
- **Space:** $O(1)$ beyond the input (or $O(n)$ depending on the sort implementation).

## Edge cases

- `n = 2`: one team; the target is its only sum, so the product is always returned.
- Duplicate skills: a team such as $(3, 3)$ is handled like any other pair.
- All skills equal: every pair sums to the same value and the chemistry sum is accumulated normally.
- Impossible divisions (e.g. `[1,1,2,3]`): detected at the first mismatching pair, returns `-1`.
- Large products: the sum exceeds 32-bit range, so accumulate in a 64-bit type.
- The input length is guaranteed even, so no odd-count special case is needed.
