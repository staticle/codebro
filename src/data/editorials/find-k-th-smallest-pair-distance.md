An array is given, and among all pairs of indices we need the `k`-th smallest absolute difference. With `n` up to 10,000 there are up to about 50 million pairs, so generating every distance and sorting them is both too slow and too memory-hungry, and a heap that pops `k` pairs can be just as bad when `k` is large. The way in is to stop treating the distances as a list and instead count how many are at most a given value.

## The key observation

Let `count(d)` be the number of pairs whose distance is at most `d`. This function is nondecreasing in `d`, and the answer is the smallest `d` with `count(d) >= k`. If `count(d) >= k`, the `k`-th smallest distance is at most `d`; if `count(d) < k`, it is larger. The smallest such `d` must itself be a pair distance, because `count` only jumps when `d` reaches an actual distance, and at that point fewer than `k` pairs were strictly below it. So the answer can be binary searched over `[0, max(nums) - min(nums)]`.

## Approach

Sort the array first. Then, for a candidate `d`, count qualifying pairs in linear-ish time: for each index `i`, the valid partners are the earlier indices `j < i` with `nums[i] - nums[j] <= d`, i.e. `nums[j] >= nums[i] - d`. A binary search for `nums[i] - d` in the sorted prefix gives `j`, and `i - j` pairs end at `i`. Sum over `i` and compare with `k`.

Binary search the smallest `d` whose count reaches `k`:

```text
sort nums
lo = 0
hi = nums[-1] - nums[0]
while lo < hi:
    mid = (lo + hi) >> 1
    if count(mid) >= k:
        hi = mid
    else:
        lo = mid + 1
return lo

count(d):
    cnt = 0
    for i in 0..n-1:
        j = first index with nums[j] >= nums[i] - d
        cnt += i - j
    return cnt
```

Invariant of the search: `count(hi) >= k` (initially true since `hi` is the largest possible distance, so it counts all pairs) and no smaller known-good value is excluded. The branch `count(mid) >= k` keeps `mid` as a possible answer by setting `hi = mid`; the other branch proves `mid` is too small and sets `lo = mid + 1`. When `lo == hi`, it is the smallest value satisfying the predicate, which the key observation identifies with the `k`-th smallest distance.

## Complexity

- **Time:** `O(n log n)` for sorting, then `O(log(max(nums) - min(nums)))` binary-search steps, each `O(n log n)` with the per-index binary search (or `O(n)` with a moving pointer, since the lower bound is nondecreasing in `i`). With distances bounded by `10^6`, this is around 20 checks.
- **Space:** `O(1)` extra beyond the input array.

## Edge cases

- Duplicate values: they produce distance `0`, so the answer can be `0` (for example `[1,3,1]` with `k = 1`).
- All elements equal: `hi = 0`, the loop is skipped, and the answer is `0`.
- `k` equal to the total number of pairs: the answer is `max - min`.
- Two elements: there is one pair, and `k` must be `1`.
- Counts and `k`: `k` can be about 50 million, so use a wide integer in fixed-width languages.
- Answer equal to the maximum distance: the search range includes `hi`, so it is found correctly.
- Unsorted input: sorting is required before the two-pointer or binary-search counting works.
