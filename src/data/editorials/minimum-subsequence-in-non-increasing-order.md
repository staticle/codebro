We need a subsequence whose sum is strictly greater than the sum of everything left out - the "majority" of the total - and among all such subsequences we prefer the smallest one, breaking ties by the largest sum, returned in non-increasing order. All values are positive, which is the constraint that makes the problem easy. The naive trap is to search subsets (exponential), or to sort ascending, or to stop when the chosen sum merely reaches half the total: the comparison is strict, so equality is not enough (example 2 stops one element later for exactly this reason).

## The key observation

Let the total be `S` and the chosen sum be `T`. The condition is `T > S - T`, i.e. `2T > S`. Since every element is positive, for any fixed size the largest possible chosen sum comes from taking the largest elements. So the smallest feasible size is found by taking elements from largest to smallest until their sum exceeds the remaining sum - and at that size this choice also has the maximum sum among feasible ones. That is why the greedy prefix is simultaneously minimal in size and maximal in sum.

## Approach

- Compute `S = sum(nums)` and sort `nums` descending.
- Accumulate elements into `ans`, tracking their sum `T`.
- After appending each element, stop as soon as `T > S - T`.
- Return `ans`, which is already non-increasing.

```text
S = sum(nums)
sort nums descending
ans = []; T = 0
for x in nums:
    T += x
    ans.append(x)
    if T > S - T:
        break
return ans
```

Every iteration moves exactly one of the largest remaining values into the answer, so `ans` is always the prefix of the descending order. The strict comparison is what rejects `[7,7]` in example 2: with `T = 14` and `S - T = 14` the loop continues, and the next element 6 makes `T = 20` against 8.

Let `m` be the first prefix length with `2 * T_m > S`, where `T_m` is the sum of the `m` largest elements. No smaller size works: for any subsequence of size `k < m`, its sum is at most `T_k`, and `2 * T_k <= S` by minimality of `m`. Among size-`m` subsequences, the prefix has the maximum sum `T_m`, so it satisfies the condition whenever any size-`m` choice does, and it wins the maximum-sum tie-break. Since `T_m` is strictly the largest sum for the minimal size, the answer is unique - matching the statement's guarantee - and the greedy output is exactly it. Because the input is sorted descending and elements are appended in that order, the required non-increasing order is automatic.

## Complexity

- **Time:** `O(n log n)` for the sort plus one linear pass.
- **Space:** `O(n)` for the sorted copy and the answer; the scan itself is `O(1)` extra.

## Edge cases

- Single element: `T = x > 0 = S - T`, returns `[x]`.
- All elements equal, e.g. `[4,4,4]`: `S = 12`, one 4 is not enough (4 vs 8), two are (8 vs 4), returns `[4,4]`.
- Exact half reached: the strict `>` keeps going, as in `[4,4,7,6,7]`.
- Duplicates: they are ordinary values; two equal 7s are both taken before 6.
- The input is guaranteed positive; with zeros or negatives the greedy rationale (largest sum per size) would need revisiting, since the condition `2T > S` and the ordering argument both rely on positivity.
