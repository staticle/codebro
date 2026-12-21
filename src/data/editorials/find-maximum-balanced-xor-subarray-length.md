Return the length of the longest subarray whose bitwise XOR is zero and that contains an equal number of even and odd values, or 0 if none exists. With $n \le 10^5$, checking every subarray is $O(n^2)$ and too slow, and because the two conditions look independent it is tempting to track them separately and miss subarrays that satisfy both at once.

## The key observation

Both conditions are cancellations across a subarray, and cancellations are differences of prefix states. The XOR of `nums[j+1..i]` is zero exactly when the prefix XORs at `j` and `i` agree; the evens-minus-odds count of the subarray is zero exactly when the prefix balance (even count minus odd count) agrees. A subarray is valid if and only if its two endpoints share one combined state `(xor, balance)`.

## Approach

Scan once, maintaining `a` (running XOR) and `b` (running balance: $+1$ per even value, $-1$ per odd value). Store the first index at which each state appeared in a hash map, seeded with the empty prefix `(0, 0)` at index $-1$. When the current state repeats, the distance back to its first occurrence is a candidate length; a brand-new state is recorded at the current index.

```text
d = {(0, 0): -1}
a = 0, b = 0, ans = 0
for i, x in enumerate(nums):
    a ^= x
    b += (x is even ? +1 : -1)
    if (a, b) in d:
        ans = max(ans, i - d[(a, b)])
    else:
        d[(a, b)] = i
return ans
```

The invariant is that `d` maps every state seen so far, including the empty prefix, to its earliest index. If the states at $p < i$ agree, the elements between cancel in both components: XOR is self-inverse, so the subarray XOR is 0, and a zero balance difference forces equal even and odd counts. Conversely any valid subarray yields two equal states, so it is measured when its right endpoint is processed, and using the earliest left endpoint maximizes the length for that state. Keeping only first occurrences loses nothing for length. The Java and TypeScript references pack the pair into a single integer key (`a << 32 | b`, with `b` offset by `nums.length` to stay non-negative) to hash one primitive instead of a tuple; the logic is identical.

## Complexity

- **Time:** $O(n)$ - one pass with constant hash-map work per element.
- **Space:** $O(n)$ for the map; at most $n+1$ distinct states are stored.

## Edge cases

- `[0]`: the single 0 has XOR zero but is one even and zero odds, so the answer is 0.
- Zeros count as even for the balance; `x % 2` decides.
- A subarray that is XOR-zero but lopsided in parity, or balanced but with non-zero XOR, never counts.
- No state ever repeats: the seed at $-1$ still measures whole-prefix candidates, and the answer stays 0.
- State width: XOR fits in 32 bits for `nums[i] <= 10^9`; the balance lies in $[-n, n]$.