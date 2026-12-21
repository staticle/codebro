Cut a string of length at most 200 into exactly $k$ contiguous parts and make each part a semi-palindrome with as few letter changes as possible. A string of length $m$ is a semi-palindrome if for some divisor $d$ of $m$ with $d < m$, the characters at positions congruent mod $d$ - read in order - each form a palindrome. A length-1 string has no valid divisor, so every part must have length at least 2. Two layers: the cost of every substring, then a partition DP.

## Approach

**Substring costs.** For a substring of length $m$ and a divisor $d$, there are $m/d$ groups, each of length $m/d$: group $c$ holds indices $c, c+d, c+2d, \dots$. Making a group a palindrome costs exactly one change per mismatched mirror pair, and groups are disjoint, so the cost for $d$ is the total number of mismatched pairs over all groups. Take the minimum over every divisor $d < m$ to get `cost[i][j]` for the substring $s[i-1..j-1]$.

The reference pairs index $l$ with $r = (m/d - 1 - l/d)\,d + l \bmod d$: the group index is $l \bmod d$, the position inside the group is $l/d$, and the mirror position is $m/d - 1 - l/d$. It stops at $l \ge r$ so each pair is counted once.

**Partition DP.** Let `f[i][j]` be the minimum changes to split the first $i$ characters into $j$ semi-palindromic parts. The last part is $s[h..i-1]$ for some cut $h$, and it must have length at least 2, so $0 \le h \le i-2$.

```text
cost[i][j] = infinity for all 1 <= i <= j <= n
for i from 1 to n:
    for j from i to n:
        m = j - i + 1
        for d from 1 to m-1:
            if m % d == 0:
                changes = 0
                for l from 0 to m-1:
                    r = (m/d - 1 - l/d) * d + l % d
                    if l >= r: break
                    if s[i-1+l] != s[i-1+r]: changes += 1
                cost[i][j] = min(cost[i][j], changes)

f[0][0] = 0
for i from 1 to n:
    for j from 1 to k:
        for h from 0 to i-2:
            f[i][j] = min(f[i][j], f[h][j-1] + cost[h+1][i])
return f[n][k]
```

For a fixed substring and divisor, each group's palindrome requirement is independent, and a mismatched mirror pair needs at least one change while one change fixes it - so the per-$d$ count is exact and the minimum over $d$ is the best semi-palindrome cost. The DP invariant is that `f[i][j]` is optimal for its prefix and part count: every $j$-part split of the first $i$ characters has a last part starting at some $h+1 \le i-1$, and the recurrence tries all of them, combining an optimal prefix with an exact part cost. Skipping $h = i-1$ correctly forbids length-1 parts.

## Complexity

- **Time:** `O(n^3 + k n^2)` - `O(n^2)` substrings, each divisor costing `O(m)` (at most `O(n)` over all divisors), then the partition DP.
- **Space:** `O(n^2)` - the cost table, plus `O(nk)` for the DP.

## Edge cases

- $k = n/2$ forces mostly length-2 parts; for even $n$ every part is length 2, where the only divisor is 1 and the cost is 0 or 1.
- For prime-length parts the only divisor is 1, so the part must become a palindrome.
- A group of odd length has a free middle character, contributing nothing.
- An already semi-palindromic string (for example `"aabbaa"` split into `"aa"`, `"bb"`, `"aa"`) returns 0.
- $k = 1$: the whole string is one part.
