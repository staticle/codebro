Given a binary array `nums` and an integer `goal`, count the non-empty contiguous subarrays whose sum is exactly `goal`. The array can hold $3 \cdot 10^4$ elements, so enumerating every subarray (there are $O(n^2)$ of them) is the naive trap and will not finish. A sliding window is also awkward here: with zeros in the array, many windows share the same sum, and for `goal = 0` the window boundary is ambiguous.

## Approach

Use prefix sums. Let $P[i]$ be the sum of the first $i$ elements, with $P[0] = 0$. A subarray `nums[l..r-1]` has sum $P[r] - P[l]$, so it sums to `goal` exactly when $P[l] = P[r] - goal$.

Scan the array once, keeping a running prefix sum `s` and a counter of how many times each prefix value has been seen. Before adding the current prefix, add `cnt[s - goal]` to the answer: each earlier index with that prefix forms one valid subarray ending here. Then record the current prefix.

```text
cnt = {0: 1}          # the empty prefix
ans = 0
s = 0
for v in nums:
    s += v
    ans += cnt[s - goal]
    cnt[s] += 1
return ans
```

The C++ reference stores counts in an array indexed by prefix sum and guards with `s - goal >= 0`, since prefix sums are non-negative. The Python reference uses a `Counter`, so negative lookups simply return zero.

## Correctness

Every subarray has a unique right endpoint $r$ and a unique left endpoint $l < r$. At the moment the scan reaches $r$, the counter contains exactly the prefixes $P[0], \dots, P[r-1]$, each once per occurrence. The subarray is counted if and only if $P[l] = P[r] - goal$, which is precisely the condition that its sum equals `goal`. Summing over the counter therefore counts each valid subarray exactly once, and no invalid subarray is counted.

## Complexity

- **Time:** `O(n)` - one pass, with `O(1)` expected work per element for the hash-map counter.
- **Space:** `O(n)` - the counter holds at most $n + 1$ distinct prefix sums.

## Edge cases

- All zeros with `goal = 0`: every subarray qualifies, so the answer is $n(n+1)/2$.
- `goal = 0` with mixed values: only zero-sum subarrays are counted, handled naturally by equal prefixes.
- Leading zeros: `cnt[0] = 1` represents the empty prefix and makes subarrays starting at index 0 count.
- `goal` larger than the total array sum: no prefix difference can reach it, answer `0`.
- A single element: answer is `1` if it equals `goal`, otherwise `0`.
- In C++, `s - goal` can be negative early on; the guard avoids indexing before the array.
