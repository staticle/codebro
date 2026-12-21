The array is sorted, so equal values form one contiguous run; the task is to keep the first $k$ elements of each run and drop the rest, preserving order. With $n \le 100$ any linear method passes, and the follow-up (O(1) extra space) rules out building a new array or hashing run counts. The trap is overwriting data that still has to be read.

## Approach

Two pointers work in place: `r` scans the array while `l` marks where the next kept element goes. `cnt` tracks the length of the current run, and a value is copied only while `cnt <= k`. Because the array is sorted, comparing `nums[r]` with `nums[r-1]` is enough to detect a new run.

```text
cnt = 1
l = 1
for r in 1..n-1:
    cnt = (nums[r] == nums[r-1]) ? cnt + 1 : 1
    if cnt <= k:
        nums[l] = nums[r]
        l += 1
return nums[0..l-1]
```

Correctness: the invariant is $l \le r$ at every step — the write pointer starts at $1$ and advances at most once per read. Since writes never land ahead of the read, the only position that can be written before being consumed is `l == r`, where the assignment is a self-copy that changes nothing; positions below `r` have already been read, so overwriting them is safe. Within a run, the first $k$ elements are copied in order and the surplus is skipped. A run is exactly one distinct value, so the output keeps $\min(\text{count}, k)$ copies of each value in the original relative order, and the returned prefix `nums[0..l-1]` is the answer (the problem excludes the result buffer from the space count).

## Complexity

- **Time:** $O(n)$ — a single pass.
- **Space:** $O(1)$ extra beyond the returned prefix.

## Edge cases

- $k$ at least every run length: every iteration copies, $l$ tracks $r$, and the array ends up unchanged.
- $k = 1$: each distinct value is copied exactly once.
- All elements equal: exactly $k$ copies survive.
- $n = 1$: the single element is kept.
- Values up to $100$: no sentinel or value-based logic is needed; comparisons are pure equality.
