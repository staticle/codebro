`nums` is `1..n` in order, and a subarray is valid if it does not contain both members of any conflicting pair. We may remove exactly one pair and want the maximum number of valid subarrays. With `n` up to 10^5 and up to `2n` pairs, the naive trap is to recount every subarray for every removal, which is cubic in the worst case.

## The key observation

Normalize each pair to `(a, b)` with `a < b`. A subarray `[l, r]` is invalid exactly when some pair has `l <= a` and `b <= r`. For a fixed `l`, only the smallest right endpoint `b1` among pairs with `a >= l` matters: every `r >= b1` is invalid, so exactly `b1 - l` subarrays starting at `l` are valid. If the pair providing `b1` is removed, the blocker becomes the second smallest endpoint `b2`, a gain of `b2 - b1`.

## Approach

- Bucket each normalized pair by its smaller endpoint `a`.
- Sweep `l` from `n` down to `1`, adding the bucket `g[l]`; maintain the two smallest right endpoints `b1 <= b2`, initialized to the sentinel `n + 1`.
- Add `b1 - l` to the answer.
- Add `b2 - b1` to a gain bucket `cnt[b1]`, and keep `add = max(cnt)`.
- Return `answer + add`.

```text
for (a, b) in pairs:
    if a > b: swap(a, b)
    g[a].append(b)

cnt = [0] * (n + 2)
answer = 0
b1 = b2 = n + 1
for a in n down to 1:
    for b in g[a]:
        if b < b1:
            b2, b1 = b1, b
        elif b < b2:
            b2 = b
    answer += b1 - a
    cnt[b1] += b2 - b1
return answer + max(cnt)
```

Invariant: after handling `a`, `b1` and `b2` are the two smallest right endpoints among all pairs whose left endpoint is at least `a`. A subarray starting at `a` is valid exactly for `r < b1`, giving `b1 - a` of them; the sentinel `n + 1` counts all `r <= n` when no pair applies. Removing a pair can only help where that pair set `b1`, and the new blocker is then `b2`, so the gain `b2 - b1` is credited to `cnt[b1]`. When two pairs share the same `b1`, the second one makes `b2 = b1` and the credit is zero, so a bucket's total is a gain achievable by removing the pair that is the unique blocker for those starts. The best single removal is therefore `max(cnt)`.

## Complexity

- **Time:** `O(n + P)` - the sweep visits each pair once.
- **Space:** `O(n + P)` for the buckets and the gain array.

## Edge cases

- No conflicts: all subarrays are valid and removing a pair gains nothing.
- Two pairs sharing a right endpoint: `b2 = b1`, so no gain is claimed.
- Pair given as `[a, b]` with `a > b`: normalized by the swap.
- `n = 2` with the single pair `[1, 2]`: baseline 2 valid subarrays, removal restores all 3.
- Every pair involving the same position: only that endpoint's blocker ever counts.
