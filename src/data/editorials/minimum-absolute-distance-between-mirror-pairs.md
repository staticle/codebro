Find the minimum $|i - j|$ over pairs with $i < j$ and `reverse(nums[i]) == nums[j]`, where reversing an integer drops leading zeros (`reverse(120) = 21`); return $-1$ if no mirror pair exists. With $n \le 10^5$ all pairs are $O(n^2)$. The bookkeeping trap: storing the earliest index for each value finds a pair but not the closest one, and storing every index in a list only to scan it wastes work.

## The key observation

For a fixed right endpoint $j$, the best partner is the latest $i < j$ with `reverse(nums[i]) == nums[j]`, because the distance grows as $i$ recedes. A hash map from value to most-recent index, updated as the scan advances, holds exactly that latest partner.

## Approach

Reverse each value by digit arithmetic - trailing zeros of the input become leading zeros of the reversal and vanish naturally, matching the spec. Scan left to right: before recording index `i`, check whether `nums[i]` is already a stored reversal; if so, `i - pos[nums[i]]` is a candidate distance. Then overwrite `pos[reverse(nums[i])]` with `i`.

```text
reverse(x): y = 0; while x > 0: y = y*10 + x%10; x //= 10; return y
pos = {}
ans = infinity
for i, x in enumerate(nums):
    if x in pos:
        ans = min(ans, i - pos[x])
    pos[reverse(x)] = i
return -1 if ans == infinity else ans
```

The invariant after processing index $i$ is that `pos[v]` is the latest index $j \le i$ with `reverse(nums[j]) == v`. A mirror pair $(j, i)$ is therefore seen exactly when `i` is processed and `pos[nums[i]]` holds some $j$; overwriting keeps the most recent $j$, which minimizes $i - j$ for that right endpoint. Every mirror pair is considered at its right endpoint, so the running minimum is the answer. The sentinel (`inf` in Python, `n + 1` in Java and TypeScript - valid distances are at most $n-1$) distinguishes "no pair" from a real distance of 0, which cannot occur since $i > j$.

## Complexity

- **Time:** $O(n \cdot D)$ with $D \le 10$ digits - one reversal plus constant map work per element.
- **Space:** $O(n)$ for the map.

## Edge cases

- Trailing zeros: `[120, 21]` is a pair (reverse(120) = 21), but `[21, 120]` is not, since reverse(21) = 12.
- Palindromic values pair with earlier copies of themselves, as reverse(x) == x.
- Equal values like `[22, 22]`: distance 1.
- No mirror pair exists: return -1, not 0.
- Values up to $10^9$ keep the reversal inside 32-bit arithmetic.