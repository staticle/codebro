Given a binary string `s` of length at most `50`, return the length of the longest balanced substring: one where all zeroes come before all ones and the number of zeroes equals the number of ones. The empty substring counts as balanced, so the answer is at least `0`. A sliding window is the tempting trap - it can count equal numbers of bits but does not enforce the zeroes-first ordering, and shrinking rules for that ordering are easy to get wrong. With `n <= 50`, checking every substring directly is comfortably fast.

## The key observation

A balanced substring has exactly the shape `0^t 1^t`: a run of zeroes followed by an equal run of ones. So a substring is balanced iff it contains no zero after its first one and its ones are exactly half of its length.

## Approach

- For every start `i` and end `j`, run a helper `check(i, j)`.
- The helper scans the substring, counting ones and remembering whether a one has been seen.
- A zero after a seen one disqualifies the substring immediately.
- At the end, accept it only if `ones * 2 == j - i + 1`.
- Track the maximum accepted length and return it.

```text
check(i, j):
    cnt = 0
    for k in i..j:
        if s[k] == '1':
            cnt += 1
        else if cnt > 0:
            return false
    return cnt * 2 == j - i + 1

ans = 0
for i in 0..n-1:
    for j in i+1..n-1:
        if check(i, j):
            ans = max(ans, j - i + 1)
return ans
```

The helper returns true exactly when the substring is balanced: the `cnt > 0` branch rejects precisely the zeroes that appear after a one, and `cnt * 2 == length` forces the number of ones to equal the number of zeroes. Enumerating every substring and keeping the longest accepted one therefore yields the longest balanced substring. Substrings of odd length can never satisfy the equality, which is why the TypeScript version steps `j` by two without losing anything.

## Complexity

- **Time:** `O(n^3)` - `O(n^2)` substrings, each scanned in `O(n)`; about 125,000 steps for `n = 50`.
- **Space:** `O(1)` - a counter and the answer.

## Edge cases

- All ones, or all zeroes: no balanced non-empty substring, answer `0`.
- `"01"`: balanced, length `2`.
- `"10"`: a zero after a one, rejected, answer `0`.
- `"00111"`: only `"0011"` balances, length `4`.
- Strings with several candidate runs: each is tested independently, so overlapping runs are fine.
- Single character: no length-1 string is balanced, answer `0`.
