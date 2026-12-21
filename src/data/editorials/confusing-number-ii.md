A confusing number is one that, rotated 180 degrees, becomes a different valid number: `0, 1, 6, 8, 9` map to `0, 1, 9, 8, 6`, the digits `2, 3, 4, 5, 7` become invalid, and leading zeros after rotation are ignored (`8000` becomes `8`). Given `n` up to $10^9$, count the confusing numbers in $[1, n]$. Testing every integer and rotating it is $O(n \cdot \text{digits})$, far too slow. The constraint that matters is that every digit must be rotatable, so only numbers built from five digits can possibly qualify; a digit DP counts those up to `n` directly.

## Approach

Run a digit DP over the decimal representation `s` of `n`, carrying a `tight` flag and the value `x` built so far:

1. At position `pos`, the largest allowed digit is `s[pos]` when tight, otherwise `9`.
2. Try every digit `0..up` whose rotation in `d` is not `-1`; recurse with `x * 10 + digit`, staying tight only when the digit equals the bound and we were already tight.
3. At the end of the digits, rotate `x` digit by digit with the same table (`y = y * 10 + d[x % 10]`) and return `1` if `y != x`, else `0`.

Leading zeros are intentional: every integer in $[0, n]$ has exactly one representation padded to `len(s)` digits, so the DP counts it once. The rotation is computed as a number, so padded zeros vanish naturally, and `x = 0` rotates to itself and is excluded.

```text
d = [0, 1, -1, -1, -1, -1, 9, -1, 8, 6]
s = digits of n

rotate(x):
    y = 0
    while x > 0:
        y = y * 10 + d[x % 10]
        x = x // 10
    return y

dfs(pos, tight, x):
    if pos == len(s):
        return 1 if rotate(x) != x else 0
    up = s[pos] if tight else 9
    total = 0
    for digit in 0..up:
        if d[digit] != -1:
            total += dfs(pos + 1, tight and digit == up, x * 10 + digit)
    return total

return dfs(0, true, 0)
```

By induction on `pos`, `dfs(pos, tight, x)` counts exactly the completions of `x` to a padded number in $[0, n]$ (respecting the bound when tight) whose rotation is valid and different. The padded strings are in bijection with the integers in the range, `rotate` implements the 180-degree rotation, and `x != y` is precisely the confusing condition. Since `0` is not confusing, the result is the count in $[1, n]$.

## Complexity

- **Time:** at most $O(5^d \cdot d)$ where $d \le 10$ is the number of digits - five valid digits per position and an $O(d)$ rotation per leaf; the tight prefix prunes most of the tree, and the worst case is about $5^9 \approx 2$ million leaves.
- **Space:** $O(d)$ recursion depth.

## Edge cases

- `n < 6`: no confusing numbers, answer `0`.
- `n = 6`: just `6`.
- Strobogrammatic numbers (`0, 1, 8, 11, 69, 88, 96, 101, ...`) rotate to themselves and are not counted.
- Numbers containing `2, 3, 4, 5, 7` never enter the DP.
- Rotations that start with zeros: `10` becomes `1`, so it counts.
- `n = 10^9`: the bound has ten digits and the DP still visits only the valid-digit prefixes.
