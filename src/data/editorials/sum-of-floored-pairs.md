We need the sum of $\lfloor nums[i] / nums[j] \rfloor$ over every ordered pair of indices, including pairs with $i=j$, reduced modulo $10^9+7$. There can be $10^5$ values, so the naive double loop is $10^{10}$ divisions. The saving constraint is the value range: every entry is at most $10^5$ as well. That makes frequencies and prefix counts over values affordable, and it lets us group numerators that share the same quotient instead of visiting them individually.

## Approach

Count how often each value occurs and build a prefix-count array, so the number of values in any interval $[a,b]$ is available in constant time.

For a fixed denominator value `y` with `cnt[y]` occurrences, every numerator `x` has quotient `d = floor(x/y)`. For a given positive `d`, this happens exactly when `d*y <= x <= d*y + y - 1`. Intersect that block with the maximum value, use the prefix counts to get how many array elements fall in it, and add `cnt[y] * d * count`. The quotient `0` block (`x < y`) contributes nothing, so it can be skipped. Iterating `d` while `d*y <= maxValue` visits each denominator's blocks once. Take the modulus after each addition.

```text
cnt = frequency table of nums
mx = max(nums)

prefix[0] = 0
for v in 1 .. mx:
    prefix[v] = prefix[v-1] + cnt[v]

answer = 0
for y in 1 .. mx:
    if cnt[y] == 0:
        continue
    for d = 1; d * y <= mx; d++:
        lo = d * y
        hi = min(mx, d * y + y - 1)
        count = prefix[hi] - prefix[lo - 1]
        answer += cnt[y] * d * count
        answer %= MOD

return answer
```

For a fixed `y`, the blocks $[d y, d y + y - 1]$ partition all values from `y` upward by their quotient, so every numerator value is counted in exactly one block with the correct quotient. Multiplying by `cnt[y]` accounts for every choice of the denominator index, and the prefix count accounts for every numerator index with that value. Summing over all `y` therefore counts every ordered pair exactly once. Pairs with numerator smaller than denominator are omitted only because their quotient is zero.

## Complexity

- **Time:** `O(n + V log V)` where `V = max(nums)` - the harmonic sum $\sum_{y=1}^{V} V/y$ is $O(V \log V)$, plus linear work for counting and prefix sums.
- **Space:** `O(V)` for the frequency and prefix arrays.

## Edge cases

- One element: the only pair is `(x, x)`, whose quotient is `1`.
- All values equal: every pair contributes `1`, giving $n^2$ before the modulo.
- Large gaps between values: empty blocks have count zero and contribute nothing.
- Values larger than their denominator: they are split across several quotient blocks.
- Values smaller than their denominator: quotient zero, safely skipped.
- The answer can exceed 32 bits, so accumulate in a 64-bit integer before reducing modulo.
