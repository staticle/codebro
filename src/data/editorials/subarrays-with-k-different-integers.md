Count contiguous subarrays of `nums` containing exactly `k` distinct integers, with up to $2 \cdot 10^4$ elements. The size is the constraint that matters: enumerating subarrays is $O(n^2)$, about $4 \cdot 10^8$ work. A single sliding window that maintains exactly `k` distinct also fails, because the number of valid subarrays per right endpoint is not simply the window length: shrinking until only `k` remain discards longer windows that also have `k`, and expanding until more than `k` appear mixes in windows with fewer. The standard fix is to count subarrays with at most `k` distinct twice and subtract.

## The key observation

For each right endpoint `i`, let `pos_k[i]` be the smallest left endpoint such that `nums[pos_k[i]..i]` has at most `k` distinct values. Dropping elements from the left can only reduce distinctness, so every start in `[pos_k[i], i]` is valid and no smaller start is. The number of subarrays ending at `i` with at most `k` distinct is therefore `i - pos_k[i] + 1`, and exactly `k` is the difference: `pos_{k-1}[i] - pos_k[i]`.

## Approach

- Define `f(k)` that returns the `pos` array: slide a window with left pointer `j` and a frequency count; for each `i`, add `nums[i]`; while the window has more than `k` distinct values, remove `nums[j]` and advance `j`; record `pos[i] = j`.
- Sum `f(k - 1)[i] - f(k)[i]` over all `i`.

```text
f(k):
    pos = array(n)
    count = empty frequency map
    j = 0
    for i in 0..n-1:
        count[nums[i]] += 1
        while number of keys in count > k:
            count[nums[j]] -= 1
            if count[nums[j]] == 0: erase nums[j]
            j += 1
        pos[i] = j
    return pos

return sum(f(k - 1)[i] - f(k)[i] for i in 0..n-1)
```

The window `[j, i]` in `f` has at most `k` distinct values when the loop ends, and `j` is minimal: if `j > 0`, the window just before the last advance had `k + 1` distinct values, so any smaller start is invalid. Thus `pos_k` is exactly the minimal valid start, the counting identity follows from monotonicity in the start index, and exactly `k` equals at most `k` minus at most `k - 1` because a subarray with at most `k` distinct either has at most `k - 1` or exactly `k`. Summing over all right endpoints counts each subarray once.

## Complexity

- **Time:** `O(n)` - each index enters and leaves the window at most once per pass, and there are two passes.
- **Space:** `O(n)` for the position array and the frequency map.

## Edge cases

- `k` larger than the total number of distinct values: the answer is 0.
- `k = 1`: `f(0)` has an empty window for every `i` (`pos[i] = i + 1`), so the formula counts runs of equal values.
- All elements equal and `k = 1`: every subarray is good, giving $n(n+1)/2$.
- `k = n`: at most one subarray can qualify.
- A single element array.
- Values are bounded by `n`, so a plain count array indexed by value works instead of a map.
