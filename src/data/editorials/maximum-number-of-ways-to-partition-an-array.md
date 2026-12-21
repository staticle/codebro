You are given an integer array `nums` and an integer `k`. You may leave `nums` unchanged or change one element to `k`, and want the maximum number of pivot indices `p` (`1 <= p < n`) where the left part and the right part sum to the same value. With `n` up to $10^5$, recomputing both sums for every (element, pivot) pair is $O(n^2)$; the unchanged array alone can already be checked with prefix sums, and the reference handles every change in one sweep.

## The key observation

Let $s[i]$ be the prefix sum through index $i$ and $S = s[n-1]$ the total. A pivot `p` is balanced exactly when $s[p-1] = S - s[p-1]$, that is $s[p-1] = S/2$, so only prefix sums equal to half the total matter.

Changing `nums[i]` to `k` shifts the total by $d = k - \text{nums}[i]$ and shifts every prefix $s[j]$ with $j \ge i$ by `d`. For a pivot with `p - 1 >= i` (changed element on the left) balance needs $s[p-1] = (S - d)/2$; for `p - 1 < i` (changed element on the right) it needs $s[p-1] = (S + d)/2$.

## Approach

Build the prefix sums once, then sweep the array keeping two frequency maps: `left` holds $s[0..i-1]$ and `right` holds $s[i..n-2]$ - exactly the prefix indices of possible pivots, split by whether the changed element lies to their right or left. Initially `left` is empty and `right` contains all pivot prefixes.

1. Seed the answer with the unchanged case: `right[S/2]` if `S` is even, else 0.
2. For each index `i` with shift `d = k - nums[i]`: if `S + d` is even, the balanced-pivot count is `left[(S+d)/2] + right[(S-d)/2]`; keep the maximum.
3. Move `s[i]` from `right` to `left` and continue.

```text
s = prefix sums of nums
S = s[n-1]
right = frequencies of s[0..n-2]
ans = right[S/2] if S even else 0
left = empty map
for i in 0..n-1:
    d = k - nums[i]
    if (S + d) even:
        ans = max(ans, left[(S+d)/2] + right[(S-d)/2])
    left[s[i]] += 1
    right[s[i]] -= 1
return ans
```

At the start of iteration `i`, `left` is exactly the multiset $\{s[0], \dots, s[i-1]\}$ and `right` is $\{s[i], \dots, s[n-2]\}$ - true initially and preserved by the move at the end of each iteration. A pivot `p` with `p - 1 < i` has the changed element at index $i \ge p$ on its right, so it is balanced iff $s[p-1] = (S+d)/2$, counted once by `left`. A pivot with `p - 1 >= i` has the changed element on its left, so it is balanced iff $s[p-1] = (S-d)/2$, counted once by `right`. The two groups are disjoint and cover all `n - 1` pivots, so each candidate is exact. Trying every `i` - including `d = 0`, which re-counts the unchanged array - covers every allowed choice, so the maximum is correct. Note `(S+d)/2` is exact whenever the parity check passes, even for negative values.

## Complexity

- **Time:** $O(n)$ expected - one prefix pass and one sweep with hash-map operations.
- **Space:** $O(n)$ - prefix sums and two frequency maps.

## Edge cases

- `n = 2`: the only pivot is `p = 1`, considered for both element positions.
- `S` odd and no change makes it even: returns 0.
- `k` already present in `nums`: `d = 0` duplicates the unchanged count - harmless for a maximum.
- Repeated prefix sums: maps count each pivot separately.
- Negative values and negative `k`: half sums may be negative; map lookups miss when absent.
