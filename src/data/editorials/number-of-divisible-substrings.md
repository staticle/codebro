Each letter maps to a digit from 1 to 9 by groups (`a, b -> 1`, `c, d, e -> 2`, ..., `x, y, z -> 9`), and a substring is divisible when its digit sum is a multiple of its length. With `n <= 2000` there are about two million substrings, so `O(n^2)` is enough; the trap is recomputing the sum for every substring independently, which is `O(n^3)`. Extending a substring one character to the right updates the sum in `O(1)`.

## Approach

- Build a 26-entry table mapping each letter to its group value, 1 through 9.
- For every start `i`, keep `sum = 0` and extend `j` from `i` to `n-1`.
- Add `value[word[j]]` to the sum; the substring `word[i..j]` has length `j - i + 1`.
- If `sum % (j - i + 1) == 0`, count it.

```text
value = table mapping a..z to 1..9 by groups
ans = 0
for i in 0..n-1:
    sum = 0
    for j in i..n-1:
        sum += value[word[j]]
        if sum mod (j - i + 1) == 0:
            ans += 1
return ans
```

For each `i`, the inner loop enumerates every substring starting at `i` exactly once, and `sum` at step `j` is exactly the mapped sum of `word[i..j]`, because it starts at 0 and adds one character at a time. The test is the definition of divisible, applied with the substring's own length. Since every substring has a unique start and end, each is considered exactly once and counted exactly when it qualifies.

## Complexity

- **Time:** `O(n^2)` - one constant-time check per substring.
- **Space:** `O(1)` - a fixed 26-entry table.

## Edge cases

- Every single character qualifies, since any sum is divisible by length 1.
- Group boundaries matter: `b` maps to 1 but `c` to 2, `e` to 2 but `f` to 3.
- `n = 2000`: about two million iterations, well within limits.
- All mapped values are positive, so the sum is positive and grows; only the modulo test decides.
- Empty substrings are never considered, since the loops always take at least one character.
