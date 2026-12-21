Pick exactly `k` elements from `nums`, process them in any order, and for each either add its value or add its value times the current `mul`, with `mul` decreasing by 1 after every element. Every `nums[i] >= 1` and `n`, `mul` reach `10^5`. A DP over `(elements chosen, mul so far)` is `O(n * k * mul)` and far too slow, and the "any order" phrasing invites searching over permutations.

## The key observation

The add-vs-multiply choice is forced once you know the multiplier: for a positive element `v` at multiplier `m`, multiplying contributes `v * m` and adding contributes `v`. For `m >= 2` multiplying is strictly better; for `m <= 1` adding is at least as good (`v * m <= v`, and `m <= 0` flips the sign). So the only real decisions are which `k` elements to take and how to pair them with the multipliers `mul, mul - 1, ...`.

## Approach

- Sort `nums` ascending.
- Walk the `k` largest in descending order; for each, add `nums[i] * max(1, mul)` to the answer and decrement `mul`.
- `max(1, mul)` encodes the forced choice: while `mul >= 2` multiply; once `mul <= 1` the contribution reverts to plain addition.

```text
sort nums ascending
ans = 0
for i from n-1 down to n-k:
    ans += nums[i] * max(1, mul)
    mul -= 1
return ans
```

Two exchange arguments justify the greedy. First, larger elements should receive larger multipliers: swapping values `v1 >= v2` between multipliers `m1 > m2` changes the total by `(v1 - v2) * (m1 - m2) >= 0`, so descending pairing never hurts. Second, taking the `k` largest is optimal: every element is positive, so replacing any chosen element with a larger unchosen one only increases both candidate contributions. Together with the forced per-multiplier choice, this is exactly what the loop computes. Note that `k <= n` is guaranteed, so the loop always finds `k` elements, and the multipliers used are `mul` down to `mul - k + 1`, clamped at 1 for contribution purposes.

## Complexity

- **Time:** `O(n log n)` for the sort; the selection pass is `O(k)`.
- **Space:** `O(1)` beyond the sort.

## Edge cases

- `mul = 1`: every contribution is plain addition.
- `mul` falls to 0 or negative mid-loop: `max(1, mul)` keeps contributions positive.
- `k = n`: every element is selected.
- Sums reach `10^5 * 10^5 * 10^5 = 10^15`: use 64-bit integers.
- Ties among equal values: any order works.
