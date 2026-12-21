Sum the values of every subarray that is consecutive - adjacent differences all +1 or all -1 - with length 1 counting, modulo 1e9+7. With n up to 1e5 the trap is enumerating subarrays: checking each of the O(n^2) subarrays is O(n^3), and even an O(n^2) incremental check is far too slow. The useful structure is that the consecutive subarrays ending at one index are exactly the suffixes of the current runs.

## The key observation

Let f be the length of the longest +1 run ending at index i. Every suffix of that run is also a +1 run, so the increasing consecutive subarrays ending at i are exactly those of lengths 1..f. Likewise g for -1 runs. Keeping the sum of values of these families (s and t) lets each new element update everything in O(1): when y = x + 1, each increasing subarray ending at y is either [y] or an old one extended by y, so s becomes s + f_new * y.

## Approach

- Track f, g (run lengths) and s, t (sum of values of all increasing/decreasing consecutive subarrays ending at the previous index), starting from nums[0].
- For each adjacent pair (x, y), when y - x == 1: increment f, add f * y to s, add s to the answer; otherwise reset f = 1, s = y.
- When y - x == -1: increment g, add g * y to t, add t to the answer; otherwise reset g = 1, t = y.
- When |y - x| != 1: add y, the singleton that neither family counted.
- Reduce the answer modulo 1e9+7.

```text
f = g = 1; s = t = nums[0]; ans = nums[0]
for x, y in adjacent pairs:
    if y - x == 1: f += 1; s += f * y; ans += s
    else:          f = 1;  s = y
    if y - x == -1: g += 1; t += g * y; ans += t
    else:           g = 1;  t = y
    if |y - x| != 1: ans += y
return ans mod (1e9 + 7)
```

Invariant: after y is processed, s is the sum of values of all increasing consecutive subarrays ending at y and f their count (the longest run length). Extending each of the f_old subarrays by y and adding the singleton gives s_old + f_old * y + y = s_old + f_new * y; when the run breaks the family is just [y]. The same holds for t and g. Every consecutive subarray is counted exactly once - at its right end - by exactly one family: the two families share only the singleton, and the `|y - x| != 1` branch adds it precisely when neither branch did.

## Complexity

- **Time:** `O(n)` - one constant-time update per element.
- **Space:** `O(1)` beyond the input; the running sums need 64-bit integers even though the answer is modular.

## Edge cases

- `[1,2,3]`: 1+2+3 + (1+2) + (2+3) + (1+2+3) = 20.
- `[7,6,1,2]`: 32 - the singles 16, plus [7,6] and [1,2].
- Equal neighbours such as `[2,2]`: difference 0, only singletons count.
- A single element: returned unchanged.
- Long monotone arrays: f reaches n, so s grows to about 1e15; keep it in a 64-bit type and reduce only the answer.
