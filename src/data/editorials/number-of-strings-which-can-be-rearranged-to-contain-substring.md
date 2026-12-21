Count length-`n` strings over lowercase letters whose characters can be rearranged so that `"leet"` appears as a contiguous substring, modulo `10^9 + 7`. With `n` up to 10^5, enumerating strings is hopeless, and counting strings that already contain `"leet"` as a subsequence answers a different question - the rearrangement is the whole point. The trap is treating positions as meaningful: after rearrangement, only the multiset of letters matters.

## The key observation

A multiset can be arranged into a string containing `"leet"` exactly when it holds at least one `l`, two `e`s and one `t` - place those four letters together in that order and the rest anywhere. So the task is counting strings of length `n` whose letter counts meet those three thresholds, regardless of order.

## Approach

Dynamic programming over the remaining positions with a capped state of what has been collected so far: `l` capped at 1, `e` capped at 2, `t` capped at 1. From state `(i, l, e, t)` with `i` positions left, the next character is one of:

- any of the 23 letters other than `l`, `e`, `t` - state unchanged;
- `l` - state becomes `(l+1)` capped at 1;
- `e` - state becomes `(e+1)` capped at 2;
- `t` - state becomes `(t+1)` capped at 1.

Capping is what keeps the table small: exceeding a threshold is as good as reaching it exactly. The base case `i == 0` returns `1` only when the state is `(1, 2, 1)`, i.e. the collected letters can form `"leet"`.

```text
MOD = 10^9 + 7
memo = {}

dfs(i, l, e, t):
    if i == 0:
        return 1 if l == 1 and e == 2 and t == 1 else 0
    if (i, l, e, t) in memo:
        return memo[(i, l, e, t)]
    res = 23 * dfs(i-1, l, e, t)            # all letters except l, e, t
        + dfs(i-1, min(1, l+1), e, t)       # l
        + dfs(i-1, l, min(2, e+1), t)       # e
        + dfs(i-1, l, e, min(1, t+1))       # t
    memo[(i, l, e, t)] = res % MOD
    return memo[(i, l, e, t)]

return dfs(n, 0, 0, 0)
```

By induction on `i`, `dfs(i, l, e, t)` counts the ways to fill `i` positions so that, together with the already-collected letters, the final multiset is good. Every string is classified by its next character into exactly one of the four branches, the multiplier 23 accounts for the ordinary letters, and capped increments never lose a distinction that matters because only the thresholds `1`, `2`, `1` are tested. Hence the top-level call returns exactly the number of good strings.

## Complexity

- **Time:** `O(n)` - there are `n * 2 * 3 * 2 = 12n` states, each computed once in `O(1)`.
- **Space:** `O(n)` for the memo table (the recursion depth is `n`).

## Edge cases

- `n < 4`: impossible to hold four required letters, so the answer is `0`.
- `n = 4`: exactly the 12 permutations of `l, e, e, t` are good.
- More than two `e`s or repeated `l`/`t`: the cap folds them into the same state, so they are counted correctly.
- Large `n`: every arithmetic step takes the modulus, and the multiplier 23 is applied before the modulo, so nothing overflows in the intended languages.
