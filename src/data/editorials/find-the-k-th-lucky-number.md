Lucky numbers use only the digits 4 and 7. Given $k \le 10^9$, return the $k$-th one in increasing order as a string. Generating them is too slow - the $10^9$-th has 29 digits, so the sequence is astronomically long - but every $n$-digit lucky number is smaller than every $(n+1)$-digit one, and there are exactly $2^n$ of length $n$. So the problem reduces to locating the length, then choosing digits.

## The key observation

Lengths form contiguous blocks: block $n$ holds $2^n$ numbers and ends at rank $2^{n+1} - 2$ overall. Subtract each block until $k$ fits, and $k$ becomes the 1-based rank inside length $n$. Within a fixed length, numeric order is lexicographic order, and exactly half the strings start with `4`. So at each position the first $2^{n-1}$ ranks get `4` and the rest get `7`; choosing `7` means subtracting that first half. This is just the $n$-bit binary expansion of $k - 1$, with 0 mapped to `4` and 1 to `7`.

## Approach

The reference solution:

- `n = 1; while k > 1 << n: k -= 1 << n; n += 1` locates the length.
- Then repeatedly `n -= 1`; if `k <= 1 << n` append `4`, else append `7` and `k -= 1 << n`.

```text
n = 1
while k > 2^n:
    k -= 2^n
    n += 1
ans = ""
while n:
    n -= 1
    if k <= 2^n:
        ans += "4"
    else:
        ans += "7"
        k -= 2^n
return ans
```

Before each digit step, `k` is the 1-based rank among lucky strings of length `n` sharing the prefix built so far. The first $2^{n-1}$ of them start with `4`, the rest with `7`, so the branch either keeps `k` (the `4` block) or subtracts the block size (the `7` block). After $n$ steps the rank is 1 and `ans` is exactly the requested string. The length search uses the same block argument, so the two loops agree.

## Complexity

- **Time:** `O(log k)` - about 30 length skips and digit choices at the limit.
- **Space:** `O(log k)` for the returned string.

## Edge cases

- `k = 1` returns `4`; `k = 2` returns `7`.
- `k = 3` skips the length-1 block and returns `44`.
- `k = 4` returns `47`.
- Boundary ranks such as `k = 2^n` resolve to the last string of that length, all `7`s.
- `k = 10^9` returns a 29-character string, so the result must be a string - it does not fit in 64 bits.
- `1 << n` stays within 32-bit signed range for the given constraint ($n \le 29$), so the shift is safe in Java and C++.
