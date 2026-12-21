Delete exactly `k` digits from a decimal string to make the remaining number as small as possible, with no leading zeros unless the result is zero. The naive trap is trying combinations, or deleting the `k` largest digits: position matters, and a digit that looks large may sit after a much larger one. The right view is lexicographic - the result has fixed length `len(num) - k`, and among equal-length digit strings the lexicographically smallest is numerically smallest.

## The key observation

If a digit is larger than the digit immediately after it, deleting it strictly improves the number, because everything after it shifts left into a more significant position. So while removals remain, a new smaller digit should evict larger digits already chosen. That is exactly a monotonic increasing stack.

## Approach

1. Keep `remain = len(num) - k` and a stack of chosen digits.
2. For each digit `c`: while removals remain, the stack is nonempty, and its top is greater than `c`, pop and spend one removal. Then push `c`.
3. Take the first `remain` digits of the stack. If removals are left over, the digits are non-decreasing, so the largest ones are at the end and truncating is correct.
4. Strip leading zeros; if nothing remains, return `"0"`.

```text
stack = []
remain = len(num) - k
for c in num:
    while k > 0 and stack and stack[-1] > c:
        stack.pop(); k -= 1
    stack.append(c)
out = stack[:remain]
return strip_leading_zeros(out) or "0"
```

Suppose an optimal answer keeps a digit `d` at some position while discarding a later digit `e < d`. Keeping `e` and discarding `d` produces a lexicographically smaller string of the same length, contradicting optimality. The stack performs exactly these exchanges, greedily and only while removals remain; when it stops making them the kept digits are non-decreasing, so any further deletion must come from the end - hence the truncation to `remain`. Stripping zeros cannot change the numeric value, and the fallback covers an all-zero result. Therefore the returned string is the smallest achievable number.

## Complexity

- **Time:** `O(n)` - each digit is pushed once and popped at most once.
- **Space:** `O(n)` for the stack.

## Edge cases

- `k = len(num)`: everything is removed, answer `"0"`.
- Leading zeros after removal: `"10200"` with `k = 1` gives `"200"`.
- All zeros: `"0000"` with `k = 2` gives `"0"`.
- Already increasing: `"1234"` with `k = 1` gives `"123"`, truncated from the end.
- Equal digits: `"1111"` with `k = 2` gives `"11"`.
- `"10"` with `k = 1`: the `1` is popped, leaving `"0"`.
