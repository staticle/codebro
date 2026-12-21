We need the smallest positive integer absent from an unsorted array, in `O(n)` time and `O(1)` auxiliary space - no sorting, no hash set. The naive approaches (sort, or mark presence in a set) are `O(n log n)` or `O(n)` space. The constraint that unlocks the linear-time solution is the range: with `n` numbers, the answer is always in `1..n+1`, because at most `n` of those `n+1` values can be present. So only values in `1..n` matter, and they can be tracked *inside the array itself*.

## The key observation

Value `v` in `1..n` "belongs" at index `v - 1`. If every value were at its home, the first index `i` with `nums[i] != i + 1` would give the answer `i + 1`, and if all are home the answer is `n + 1`. The plan is to put each value at its home by swapping, in place.

## Approach

For each index `i`, while `nums[i]` is in `1..n` and `nums[i] != nums[nums[i] - 1]`, swap `nums[i]` with the element at its home index `nums[i] - 1`. The second condition prevents an infinite loop when the home already holds the same value (a duplicate). Afterwards, scan for the first `i` with `nums[i] != i + 1`; return `i + 1`, or `n + 1` if none.

```text
n = len(nums)
for i in 0..n-1:
    while 1 <= nums[i] <= n and nums[i] != nums[nums[i] - 1]:
        swap nums[i] with nums[nums[i] - 1]
for i in 0..n-1:
    if nums[i] != i + 1:
        return i + 1
return n + 1
```

Invariant: once the loop passes an index, the value there is either outside `1..n`, a duplicate, or correctly placed - and swaps only ever place a value at its home, never displace a correctly placed one (if the home already held it, the while condition stops). Each swap fixes at least one element, so there are at most `n` swaps in total: the while loops together are `O(n)`, not `O(n^2)`. After the pass, every value `v` in `1..n` that occurs in the array sits at index `v - 1` (duplicates aside). Therefore, if `i + 1` were present, it would be at index `i`, so `nums[i] != i + 1` proves `i + 1` is missing. If no such `i` exists, all of `1..n` are present and `n + 1` is missing.

## Complexity

- **Time:** `O(n)` - the placement pass has at most `n` swaps, and the final scan is one pass.
- **Space:** `O(1)` - the array is rearranged in place.

## Edge cases

- All non-positive or zero: answer `1`.
- `[1]`: placed at index `0`, answer `2`.
- `[2]`: `2` is out of range for `n = 1`, so it stays put and the scan returns `1`.
- Values larger than `n` (including `INT_MAX`) are ignored safely.
- Duplicates: `[1,1]` leaves index `1` holding `1`, not `2`, so the answer is `2`.
- Negative numbers are skipped by the range check.
