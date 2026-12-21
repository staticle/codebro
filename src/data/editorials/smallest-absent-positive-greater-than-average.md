We need the smallest positive integer absent from `nums` that is strictly greater than the average of `nums`, with $n \le 100$ and values in `[-100, 100]`. Two traps sit in the definition. Starting from `1` and ignoring the average condition fails the "strictly greater" requirement, and starting from $\lceil avg \rceil$ fails when the average is an integer: `[3, 5]` averages `4`, and since `5` is present the answer is `6`, not `4`.

## Approach

The smallest integer strictly greater than a real average is $\lfloor avg \rfloor + 1$, whether the average is an integer (then $\lfloor avg \rfloor + 1 = avg + 1$) or not. Compute it with integer floor division of the sum by the length, which floors toward negative infinity - Python's `//` and the reference's `Math.floor` agree - so negative averages are handled exactly. Clamp the candidate up to `1`, since the answer must be positive: an average of $-2/3$ gives `floor + 1 = 0`, while the smallest positive candidate is `1`. Then place `nums` in a set and increment the candidate past every present value; the first value missing from the set is the answer.

```text
s = set of elements of nums
ans = max(1, floor(sum(nums) / len(nums)) + 1)
while ans in s:
    ans += 1
return ans
```

Correctness: every integer strictly greater than the average is at least $\lfloor avg \rfloor + 1$, and $\lfloor avg \rfloor + 1$ itself exceeds the average, so the starting point is the smallest integer satisfying the average condition; the clamp only raises it when that condition is already met by every positive integer (average $\le 0$), and `1` remains strictly greater than such an average. The `while` loop skips exactly the present values, so it stops at the smallest absent positive greater than the average. Termination is guaranteed because `nums` is finite, so some positive integer is absent.

## Complexity

- **Time:** `O(n)` - set construction plus at most `n + 1` increments, since at most `n` distinct values are present.
- **Space:** `O(n)` for the set.

## Edge cases

- Average $\le 0$: the clamp pins the start to `1`; `[-1, 1, 2]` starts at `1`, skips the present `1` and `2`, and returns `3`.
- Integer average with the next integer present: `[3, 5]` starts at `5`, finds it present, returns `6`.
- `[4]`: average `4`, start `5`, absent, answer `5`.
- Duplicates do not affect the set; zeros and negatives are never returned because the candidate starts at `1`.
- A run of consecutive present values only lengthens the scan, bounded by `n` steps.
