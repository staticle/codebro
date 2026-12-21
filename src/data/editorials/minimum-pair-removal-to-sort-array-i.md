The operation is fully determined: always merge the adjacent pair with the smallest sum, breaking ties by the leftmost pair. There is no choice to optimize, so the "minimum number of operations" is simply the number of forced merges until the array becomes non-decreasing. The trap is to look for a DP over merge orders - none exists because the order is prescribed - or to worry that the process might not terminate.

## The key observation

Each merge replaces two adjacent values by one, shortening the array by exactly one. A length-1 or length-2 array is always non-decreasing, so at most `n - 1` merges happen and the simulation always terminates. With `n <= 50`, rescanning the array for the minimum pair after every merge is comfortably fast.

## Approach

- Copy `nums` so the input is untouched.
- While the array is not non-decreasing:
  - Scan all adjacent pairs, tracking the smallest sum; use a strict `<` comparison so the first (leftmost) pair wins ties.
  - Replace the pair at index `k` with its sum and remove the second element.
  - Increment the answer.

```text
arr = copy(nums); ans = 0
while not non_decreasing(arr):
    k = 0; best = arr[0] + arr[1]
    for i = 1 .. len(arr) - 2:
        if arr[i] + arr[i+1] < best:
            best = arr[i] + arr[i+1]; k = i
    arr[k] = best
    remove arr[k+1]
    ans += 1
return ans
```

Each iteration performs exactly the move the problem mandates, so the sequence of arrays is uniquely determined; the returned count is the length of that unique sequence until it first becomes sorted. Termination follows from the strictly decreasing length, and the loop condition guarantees the final array is non-decreasing. Because the move is forced, no other sequence of operations exists, so this count is trivially minimal.

## Complexity

- **Time:** `O(n^3)` in the worst case - up to `n` merges, each with an `O(n)` sortedness check and an `O(n)` scan.
- **Space:** `O(n)` for the working copy.

## Edge cases

- Already non-decreasing: returns `0` without touching the array.
- Length 1 or 2: always `0`.
- Duplicate sums: the strict comparison keeps the leftmost pair, as required.
- Negative values: sums compare normally.
- All equal: already non-decreasing, returns `0`.
