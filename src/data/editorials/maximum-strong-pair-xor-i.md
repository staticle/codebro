Given an array of at most 50 positive integers, find the maximum XOR over pairs `(x, y)` satisfying `|x - y| <= min(x, y)`. The same integer may be picked twice. This is the Easy version of Maximum Strong Pair XOR II, and the trap is importing the heavy machinery from the hard version - a binary trie or a sliding window - when the input is small enough for a double loop. The other trap is assuming the two picks must come from different indices; the statement explicitly allows picking one element twice, and `(x, x)` always qualifies.

## The key observation

The condition only compares the two numbers, so rewrite it: `|x - y| = max(x, y) - min(x, y)`, and `max - min <= min` is equivalent to `max <= 2 * min`. A pair is strong exactly when the larger value is at most twice the smaller - a purely numeric test that needs no sorting, window or trie.

## Approach

Enumerate every ordered pair with two nested loops, test the condition, and keep the best XOR:

```text
ans = 0
for x in nums:
    for y in nums:
        if |x - y| <= min(x, y):
            ans = max(ans, x ^ y)
return ans
```

Ordered pairs visit each unordered pair in both orders, which is redundant but harmless - the condition and XOR are symmetric - and they also visit every `(x, x)`. Since values are at most 100 there are at most 101 distinct values, so duplicates add nothing beyond repeated checks; that is fine at `n <= 50`.

`ans` starts at `0`, which is always attainable by the pair `(nums[0], nums[0])`, so it is never larger than a real answer and always at least one. Every strong pair is examined, so the maximum taken is the true maximum.

## Complexity

- **Time:** `O(n^2)` - at most 2500 pair checks, each `O(1)`.
- **Space:** `O(1)` beyond the input.

## Edge cases

- A single element: the only pair is `(x, x)`, so the answer is `0`.
- `[10, 100]`: `100 > 2 * 10`, so no cross pair is strong; the answer is `0`.
- Duplicates: `(x, x)` from the same index and from two equal indices both qualify.
- All values equal: every pair is strong and every XOR is `0`.
- Values are positive, so `min` is never zero and the `max <= 2 * min` rewrite is safe.
