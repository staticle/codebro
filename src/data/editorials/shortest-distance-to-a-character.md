For every index of `s`, we need the distance to the nearest occurrence of `c`, which is guaranteed to appear at least once. The string is at most $10^4$ characters, so the naive approach - for each index, scan every occurrence of `c` and take the minimum - is $O(n^2)$ and wastes work: neighboring indices are asking almost the same question. The trap is to treat each index independently; the distances have structure that two sweeps exploit.

## The key observation

Every occurrence of `c` is either at or to the left of an index `i`, or at or to the right of it. The nearest occurrence on the left is the most recent one seen while scanning forward; the nearest on the right is the first one seen while scanning backward. The answer at `i` is the smaller of those two distances.

## Approach

Make one left-to-right pass, keeping `pre`, the index of the last occurrence of `c` (initially $-\infty$). At each index, update `pre` if `s[i] == c`, then record `i - pre`, the distance to the closest occurrence on the left. Then make a right-to-left pass keeping `suf`, the next occurrence on the right (initially $+\infty$), and replace each entry with the minimum of itself and `suf - i`. Initializing entries to a large value means the passes can be written independently; because `c` occurs at least once, every entry ends up finite.

```text
n = len(s)
ans = [inf] * n
pre = -inf
for i in 0..n-1:
    if s[i] == c: pre = i
    ans[i] = i - pre                # nearest c on the left
suf = inf
for i in n-1..0:
    if s[i] == c: suf = i
    ans[i] = min(ans[i], suf - i)   # nearest c on the right
return ans
```

After the first pass, `pre` is exactly the last occurrence at or before `i`, so `ans[i]` is the distance to the closest occurrence on the left. After the second pass, `suf` is exactly the first occurrence at or after `i`, and the minimum with the earlier value is the distance to the closest occurrence overall: every occurrence lies on one side or the other, so the closest one must be the closest on its side. The guarantee that `c` occurs keeps every value finite.

## Complexity

- **Time:** $O(n)$ - two passes with constant work per index.
- **Space:** $O(n)$ for the answer array, $O(1)$ extra.

## Edge cases

- `c` at index 0: the left pass already has the right distances; the right pass can only lower them.
- `c` at the last index: symmetric.
- Single-character string equal to `c`: `[0]`.
- Adjacent occurrences: distance 0 at each.
- Indices before the first occurrence: the right pass is what fixes them.
- Case matters: the constraints promise lowercase letters, so a plain comparison is correct.
