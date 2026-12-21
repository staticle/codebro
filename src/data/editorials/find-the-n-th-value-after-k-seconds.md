Start with `a = [1] * n`. Every second, each element becomes the sum of all preceding elements plus itself, i.e. the prefix sum up to that index. Return `a[n - 1]` after `k` seconds, modulo `10^9 + 7`. Both `n` and `k` are at most 1000. The trap is the literal reading - for each index summing all preceding elements with an inner loop - which is `O(n^2 k)` and also easy to get wrong by reading already-updated values in the wrong direction.

## The key observation

If we update left to right in place, then when we reach index `i`, `a[i - 1]` already holds the new value of this second, and `a[i]` still holds the old one. So `a[i] += a[i - 1]` computes `old a[i] + new prefix(i - 1)`, which is exactly the new prefix sum up to `i` - the simultaneous update, done with one addition per element.

## Approach

- Initialize all `n` entries to `1`.
- Repeat `k` times: for `i` from `1` to `n - 1`, set `a[i] = (a[i] + a[i - 1]) % MOD`.
- Return `a[n - 1]`.

```text
a = [1] * n
for t in 1 .. k:
    for i in 1 .. n-1:
        a[i] = (a[i] + a[i-1]) % MOD
return a[n-1]
```

The invariant is that at the start of second `t`, `a` equals the array from the statement after `t - 1` seconds. Within the second, processing indices in increasing order gives `a[i] = old a[i] + new a[i - 1]`, and by induction on `i` the second term is the new prefix sum of the first `i` elements, so the result is the new prefix sum through `i` - the definition of the update. After the inner loop finishes, the invariant holds for `t`. Reducing modulo `10^9 + 7` at every addition is valid because the answer only asks for the value modulo that prime, and `(x + y) mod p` can be applied step by step. As a sanity check, repeated prefix sums of all ones produce binomial coefficients: the final value equals `C(n + k - 1, k)` (for `n = 4, k = 5` that is `C(8, 5) = 56`).

## Complexity

- **Time:** `O(n k)` - one addition per element per second, at most `10^6` operations.
- **Space:** `O(n)` for the array.

## Edge cases

- `n = 1`: the inner loop never runs and the answer is `1`.
- `k = 0` (outside the constraints but handled): the array stays all ones.
- Large `k`: values grow combinatorially, which is why the modulo is applied on every step rather than at the end.
- `n = 2`: the answer is `k + 1` mod `10^9 + 7`, since `a[1]` just increments by one each second.
