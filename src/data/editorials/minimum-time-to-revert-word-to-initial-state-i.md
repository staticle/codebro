Each second removes the first `k` characters and appends `k` arbitrary ones; we want the smallest positive number of seconds after which the word can be back to its initial state. For this version the word has at most 50 characters, so comparing strings after each candidate number of seconds is cheap. The trap is assuming the removed characters are appended back (a rotation) - they need not be, which makes restores possible that a rotation simulation would miss - or checking every second instead of only multiples of `k`, since after `t` seconds exactly `t*k` leading characters have been discarded.

## The key observation

After `t` seconds the first `t*k` characters are gone; the surviving suffix `word[t*k:]` must equal the prefix `word[:n - t*k]` of the same length. The `t*k` characters appended meanwhile are fully arbitrary, so they can always be chosen as `word[n - t*k:]`. If `t*k >= n`, nothing survives and the word can be rebuilt completely, so `ceil(n/k)` seconds always suffice.

## Approach

For each `i = k, 2k, ...` while `i < n`, compare `word[i:]` with `word[:n-i]`; the first match returns `i // k`. If none matched, return `(n + k - 1) // k`.

```text
n = len(word)
for i = k, 2k, ... while i < n:
    if word[i:] == word[:n-i]:
        return i // k
return (n + k - 1) // k
```

Invariant: `t` seconds are feasible exactly when `word[t*k:] == word[:n - t*k]`, or `t*k >= n`. Necessity: the suffix is untouched, so the final word's last `n - t*k` characters must equal the original prefix. Sufficiency: append `word[n - t*k:]` over the `t` seconds and the word is restored. The loop tests the multiples in increasing order, so the first hit is the minimum; if none hits below `n`, the whole word has been discarded by `ceil(n/k)` and rebuilding is trivial.

## Complexity

- **Time:** `O(n^2 / k)` worst case - up to `n/k` comparisons of up to `n` characters each; with `n <= 50` this is trivial.
- **Space:** `O(n)` for the compared slices.

## Edge cases

- `k = n`: the loop is empty, so the answer is 1.
- `k` divides `n` and the word is not periodic: `n/k`.
- The word is periodic with period `k`: `word[k:] == word[:-k]`, so 1.
- `k = 1`: every suffix is compared with the matching prefix; the answer is the smallest border shift, else `n`.
- `n` not divisible by `k`: the last step discards a partial word, still `ceil(n/k)`.
- Single-character word (`n = 1`, `k = 1`): loop empty, answer 1.
