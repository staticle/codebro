We may repeatedly delete `ab` for `x` points or `ba` for `y` points and want the maximum total. With length up to $10^5$, trying removal orders is hopeless - the naive trap. The greedy that works is by value: always take the more valuable pair first, because once the high-value pairs are exhausted the leftovers only admit the low-value pair.

## Approach

- If `x < y`, swap `x` with `y` and swap the roles of the two letters, so `a` always denotes the first letter of the high-value pair.
- Scan left to right with two counters: `cnt1` unmatched `a`s, `cnt2` unmatched `b`s that had no `a` before them.
- On `a`: increment `cnt1`.
- On `b`: if `cnt1 > 0`, pair it with an `a` and score `x`; otherwise increment `cnt2`.
- On any other character the current block of a's and b's ends: score `min(cnt1, cnt2) * y` and reset both counters.
- Flush once more at the end.

```text
if x < y: swap(x, y) and swap(a, b)
ans = cnt1 = cnt2 = 0
for c in s:
    if c == a: cnt1 += 1
    elif c == b:
        if cnt1 > 0: ans += x; cnt1 -= 1
        else: cnt2 += 1
    else:
        ans += min(cnt1, cnt2) * y
        cnt1 = cnt2 = 0
ans += min(cnt1, cnt2) * y
return ans
```

Characters other than a/b separate independent blocks: a pair must be adjacent at removal time, and a separator is never removed, so no pair can ever span it. Within a block, the scan is the usual stack matching for the high-value pair and removes the maximum possible number `P` of them. Let `A`, `B` be the block's letter counts and consider any removal sequence with `k_ab` high-value and `k_ba` low-value removals. Then `k_ab <= P`, and `k_ab + k_ba <= min(A, B)` because every removal consumes one of each letter. Hence

$$\text{score} = y(k_{ab}+k_{ba}) + (x-y)k_{ab} \le y\min(A,B) + (x-y)P.$$

The scan attains that bound: after `P` high-value pairs the residual is $b^{cnt2}a^{cnt1}$ with `cnt2 = B - P` and `cnt1 = A - P`, so the low-value pairs it takes are exactly $\min(A,B) - P$. Summing optimal block values gives the global optimum.

## Complexity

- **Time:** $O(n)$ - one pass with $O(1)$ work per character.
- **Space:** $O(1)$ - two counters and the answer.

## Edge cases

- `x == y`: the swap is skipped, and either order gives the same score.
- No a/b characters, or only one of the two letters: answer 0.
- `"ba"` with `x > y`: only the low-value pair exists, answer `y`.
- `"ab"` with `x < y`: after the swap the high-value pattern is `ba`, so the leftover is flushed as one low-value pair.
- Fully alternating strings: no leftover, every removal is high-value.
- Long runs like `"aaaa...bbbb"`: the scan matches as many high-value pairs as possible and leaves the surplus unmatched.
