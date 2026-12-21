A subarray is balanced when it contains equally many distinct even values and distinct odd values. With `n <= 1500`, an `O(n^2)` sweep over all subarrays is comfortably fast. The naive trap is reaching for a sliding window: distinct counts do not shrink monotonically when the left border moves, so no shrink rule is safe. A second trap is counting occurrences instead of distinct values - repeats must not disturb the balance.

## The key observation

For a fixed left border, extending the right border never removes a value. So one pass per start, crediting each value the first time it appears, gives the distinct even and odd counts of every subarray starting there for free.

## Approach

1. Loop over each start `i`.
2. Reset a seen-set and two counters `cnt[0]`, `cnt[1]` for even and odd.
3. Extend `j` from `i` to the end. When `nums[j]` is unseen, add it to the set and increment `cnt[nums[j] & 1]`.
4. Whenever `cnt[0] == cnt[1]`, the subarray `[i..j]` is balanced; update the answer with its length.

```text
ans = 0
for i in 0..n-1:
    vis = empty set
    cnt = [0, 0]
    for j in i..n-1:
        if nums[j] not in vis:
            vis.add(nums[j])
            cnt[nums[j] & 1] += 1
        if cnt[0] == cnt[1]:
            ans = max(ans, j - i + 1)
return ans
```

Invariant: during the inner loop for start `i`, `vis` holds exactly the distinct values of `nums[i..j]` and `cnt[p]` the number of those with parity `p`, because each value increments its counter only at its first occurrence in the window. Every subarray has a unique start, so it is examined as `[i..j]` for exactly one `i`, and the maximum is taken over every balanced window exactly when its counts agree. Resetting per start keeps windows honest; there is no cross-start state that could leak.

## Complexity

- **Time:** `O(n^2)` - about 1.1 million window steps for `n = 1500`, each with amortized `O(1)` set work.
- **Space:** `O(n)` - the seen-set for the current start.

## Edge cases

- All values share one parity: the counts never agree, answer `0`.
- A single element is never balanced: one distinct value, zero of the other parity.
- Heavy duplicates, e.g. `[3,2,2,5,4]`: repeats add nothing, the whole array can still balance.
- The entire array balanced: the answer is `n`.
- Values up to `10^5`; parity via `& 1` works for positives.
- The answer starts at `0`, so "no balanced subarray" is representable.
