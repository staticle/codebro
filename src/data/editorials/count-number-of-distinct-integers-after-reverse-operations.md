Reverse the digits of every original number, append the reversals, and count the distinct values in the resulting $2n$ array. Here $n \le 10^5$ and values are at most $10^6$. The traps: literally building the doubled array and re-reversing strings (the set makes the array irrelevant), forgetting that reversal is numeric so leading zeros disappear (`10` becomes `1`), and reversing the appended values as well - the statement applies the operation only to the original integers, so only two layers exist.

## Approach

```text
s = set(nums)
for x in nums:
    y = 0
    while x > 0:
        y = y * 10 + x % 10
        x //= 10
    s.add(y)
return len(s)
```

The loop peels `x` from the least significant digit and builds `y` most significant first - exactly the digit reversal. Leading zeros of the reversed form vanish automatically: a zero digit contributes `y * 10`, which leaves `y` unchanged. The loop consumes a local copy, so the originals already inserted in the set are untouched.

For each original `x` exactly one value `rev(x)` is appended, so the final multiset is `nums` together with `{rev(x) : x in nums}`; its distinct values are precisely the set the code builds. The digit loop computes `rev(x)`: after each step, `y` is the reversal of the digits removed so far and `x` holds the remaining suffix, so when `x` reaches zero `y` is the full reversal with leading zeros dropped, matching the problem's definition (`01` is just `1`). Hence `len(s)` is exactly the number of distinct integers in the final array.

## Complexity

- **Time:** $O(n \log V)$ - at most seven digits per value since $V \le 10^6$.
- **Space:** $O(n)$ for the set.

## Edge cases

- `[2,2,2]` returns 1 - all values and reversals coincide.
- Palindromes such as `121` add themselves to the set, changing nothing.
- `10` contributes `1`, which may already be present.
- `[1,13,10,12,31]` returns 6, matching the example.
- A value ending in several zeros, e.g. `1200`, reverses to `21`.
- A single-element array returns 1 or 2 depending on whether its reversal differs.
