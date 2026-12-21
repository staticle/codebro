One operation chooses any subarray `nums[l..r]` and replaces each of its elements with the bitwise AND of the subarray. We must make all elements of `nums` equal in the fewest operations, with $n \le 100$ and $1 \le nums[i] \le 10^5$. The framing invites search: scanning subarray choices, planning repeated partial ANDs, or reasoning about which segments to collapse. None of that is needed - the answer is never more than `1`, and spotting why is the whole solution.

## The key observation

The subarray range is unrestricted, so choosing the full range `[0, n-1]` replaces every element with the AND of all elements - one value repeated `n` times. A single operation therefore always equalizes the array, whatever the values are.

## Approach

The answer is binary. If the array is already all equal, zero operations are needed; otherwise one full-range AND finishes the job, and at least one operation is required, so the answer is exactly `1`. The reference simply tests whether any element differs from `nums[0]`.

```text
if every x in nums equals nums[0]:
    return 0
return 1
```

Correctness: when all elements are equal, zero operations trivially satisfy the goal and no smaller count exists, so `0` is minimal. When they are not all equal, at least one operation is necessary, and the single full-range operation produces an array whose every entry is the AND of the original elements - all equal by construction. Hence `1` is simultaneously achievable and necessary. The AND itself needs no analysis: any collection of positive integers ANDs to some well-defined value, and the operation is defined to spread that value across exactly the chosen range, so the result is always a fully equal array.

## Complexity

- **Time:** `O(n)` - a single pass checking equality with the first element.
- **Space:** `O(1)` beyond the input.

## Edge cases

- `n = 1`: a single element is trivially all equal, answer `0`.
- Already equal (`[5, 5, 5]`): answer `0`; do not apply a "helpful" operation.
- Any two differing elements force answer `1`, no matter how many distinct values exist or how large `n` is (`[1, 2]` gives `1`).
- The full-range AND can be `0` (e.g. `[1, 2]` ANDs to `0`): that is fine - every element becomes `0`, which is still equal.
- No subarray reasoning, interval DP, or greedy is ever required; the unrestricted range collapses the puzzle to a single equality check.
