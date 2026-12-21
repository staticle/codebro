Count the subarrays of a binary array in which no two adjacent elements are equal. With `n` up to `10^5` there are about `5 * 10^9` subarrays in the worst case, so checking each one is too slow - and the answer itself can exceed 32-bit range, which is a second trap. The saving structure is that an alternating subarray is simply a slice of a maximal alternating run.

## The key observation

Let `run` be the length of the longest alternating suffix ending at index `i`. Every alternating subarray ending at `i` is a suffix of that longest one, and every suffix of it is alternating, so there are exactly `run` of them. Extending the previous suffix by one element keeps it alternating when `nums[i] != nums[i-1]`; otherwise no alternating subarray ending at `i` can contain `i-1`, so the run restarts at `1`.

## Approach

Scan left to right, maintaining `run` and the accumulated answer. Start both at `1`, since the first element forms one alternating subarray, then for each next element update `run` and add it to the answer. Since each alternating subarray is counted exactly once, at its right end, the total is the sum of the run lengths.

```text
ans = 1
run = 1
for i = 1 to n - 1:
    if nums[i] != nums[i - 1]:
        run += 1
    else:
        run = 1
    ans += run
return ans
```

The invariant is that after processing index `i`, `run` equals the length of the longest alternating suffix ending at `i`. For the base case, a single element is trivially alternating. In the inductive step, if `nums[i] != nums[i-1]`, any alternating suffix ending at `i` extends one ending at `i-1`, and the longest does, giving `run_prev + 1`; if the two are equal, no alternating subarray can contain both, so only the singleton remains, giving `1`. The number of alternating subarrays ending at `i` is exactly `run`, because they are precisely the suffixes of that longest one. Summing over all right ends counts every subarray once.

## Complexity

- **Time:** `O(n)` - one constant-time step per element.
- **Space:** `O(1)` - two counters.

## Edge cases

- `n = 1`: the loop is empty and the answer is `1`.
- All elements equal: every run restarts, so the answer is `n` (only singletons).
- Fully alternating: the answer is `n(n+1)/2`, about `5 * 10^9` for `n = 10^5`, which overflows 32-bit integers - C++ needs `long long`; JavaScript's `Number` stays exact below `2^53`.
- Binary values: the test is just inequality, so `0 != 1` and `1 != 0` are handled identically.
- A repeated value cuts the run immediately; no longer window can span it.
