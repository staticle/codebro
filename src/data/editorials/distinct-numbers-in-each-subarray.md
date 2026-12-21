For every window of exactly `k` consecutive elements, count how many different values it holds. There are `n - k + 1` windows and `n` reaches $10^5$, so rebuilding a set per window costs $O(nk)$ - up to $10^{10}$ operations. The naive traps are recomputing distinctness from scratch and using a set without multiplicities, which deletes a value that still occurs elsewhere in the window.

## Approach

The reference maintains a frequency map while sliding:

1. Count the first `k` elements in a hash map and record the number of keys as the first answer.
2. For each entering index `i = k..n-1`, increment the count of `nums[i]`.
3. Decrement the count of the leaving element `nums[i-k]`; if it reaches zero, erase the key.
4. Append the number of keys.
5. Return the list of answers.

The map's keys are exactly the distinct values of the current window, so its size is that window's answer.

```text
cnt = frequency map of nums[0..k-1]
ans = [number of keys in cnt]
for i = k to n - 1:
    cnt[nums[i]] += 1
    cnt[nums[i - k]] -= 1
    if cnt[nums[i - k]] == 0:
        erase nums[i - k]
    ans.append(number of keys in cnt)
return ans
```

Invariant: at the start of the iteration for `i`, `cnt` holds the multiplicities of exactly the window `nums[i-k..i-1]`, so its key set is that window's distinct values. The update adds the entering element and removes one copy of the leaving element, restoring the invariant for `nums[i-k+1..i]`. A key is erased exactly when its last copy leaves, so the key count never drops a value that is still present and never keeps one that is gone. The first window is counted directly, and each of the `n-k+1` windows is appended exactly once.

## Complexity

- **Time:** $O(n)$ expected - each element enters and leaves once, with $O(1)$ expected hash operations.
- **Space:** $O(k)$ for the frequency map, since a window holds at most `k` distinct values.

## Edge cases

- `k = n`: only one window, answered by the initial count.
- `k = 1`: every answer is 1.
- All elements equal: every window has one distinct value.
- All elements distinct: every window has `k`.
- The leaving value still occurs in the window: its count stays positive and the key is kept.
- Values up to $10^5$: an array of counters would also work, but the map assumes nothing about the range.
