In a town of `n` people, one may be the judge: the judge trusts nobody, and everybody else trusts the judge. Given trust pairs `[a, b]` meaning `a` trusts `b`, return the judge's label or `-1`. With `n` up to 1000 and up to `10^4` trust pairs, the naive trap is building an `n x n` trust matrix and rescanning it for each candidate, or checking only who is trusted by many people and forgetting that the judge must also trust nobody - and that `n = 1` makes the lone person a judge vacuously.

## Approach

1. Keep two arrays: `out[i]` is how many people `i` trusts, `in[i]` is how many people trust `i`.
2. For each pair `[a, b]`, increment `out[a]` and `in[b]`.
3. Scan `i` from 1 to `n` and return the first `i` with `out[i] == 0` and `in[i] == n - 1`.
4. If none qualifies, return `-1`.

```text
findJudge(n, trust):
    out = array of n + 1 zeros
    in  = array of n + 1 zeros
    for (a, b) in trust:
        out[a] += 1
        in[b]  += 1
    for i from 1 to n:
        if out[i] == 0 and in[i] == n - 1:
            return i
    return -1
```

The two conditions are exactly the judge's definition. Necessity is immediate: a judge trusts nobody, so its out-degree is 0, and all `n - 1` other people trust it, so its in-degree is `n - 1`.

Sufficiency: if `in[i] == n - 1` and `out[i] == 0`, then every other person has an edge to `i` (pairs are unique and nobody trusts themselves, so these are `n - 1` distinct people), and `i` has no outgoing edge. That is precisely a town judge. At most one person can qualify: if both `i` and `j` had in-degree `n - 1`, then `i` would trust `j` and `j` would trust `i`, contradicting out-degree 0. So the scan order does not matter. For `n = 1`, the empty trust list gives `out[1] = 0` and `in[1] = 0 = n - 1`, and the single person is correctly returned.

## Complexity

- **Time:** `O(n + m)` - one pass over the `m` trust pairs and one over the people.
- **Space:** `O(n)` - two degree arrays, no matrix.

## Edge cases

- `n = 1` with empty trust: `1`.
- No trust at all and `n > 1`: `-1`.
- Someone trusted by everyone but who trusts someone else: `-1`.
- Two people trusting each other: both fail the out-degree test.
- Disconnected trust clusters: no one reaches in-degree `n - 1`, so `-1`.
