The score of `n` sums `d * freq(d)` over distinct digits `d`, where `freq(d)` counts occurrences of `d` in `n`. With `n` up to $10^9$ a frequency table feels natural, but the definition collapses to something much simpler once you expand the product.

## The key observation

`d * freq(d)` is just `d` added once per occurrence of `d`. Summing over all distinct digits therefore counts every digit position of `n` exactly once with its own value - the score is simply the digit sum of `n`. No counting, no table, no second pass over digits.

## Approach

Peel digits off the right end of `n` in a loop: add `n % 10` to the answer, shift `n` right by one decimal digit with integer division, and stop when nothing remains.

```text
ans = 0
while n > 0:
    ans += n % 10
    n = n / 10   # integer division
return ans
```

The invariant is that after each iteration, `ans` equals the sum of the digits already removed from `n`, and `n` holds exactly the untouched prefix. Removing one digit per iteration touches every digit position exactly once, so the loop ends with `ans` equal to the sum over all positions - which, by the observation, is $\sum_d d \cdot freq(d)$. Zeros contribute nothing either way, so digits like the `0` in `101` need no special handling.

## Complexity

- **Time:** `O(log n)` - one iteration per decimal digit, at most 10 for $n \le 10^9$.
- **Space:** `O(1)` - two integers.

## Edge cases

- Single-digit `n`: the loop runs once and returns `n` itself.
- `n = 10^9` (`1000000000`): nine zeros plus the leading `1`, score 1.
- Digits repeated across the number (like `101`): each occurrence is added when its position is peeled, matching `freq`.
- `n >= 1` is guaranteed, so the loop body always runs at least once; there is no zero-input case to worry about.
