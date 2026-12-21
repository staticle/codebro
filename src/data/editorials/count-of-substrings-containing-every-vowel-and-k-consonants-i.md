Count substrings of `word` that contain all five vowels at least once and exactly `k` consonants. With `word` at most 250 characters here, even `O(n^2)` enumeration passes, but the interesting trap is the "exactly" - a sliding window naturally handles "at least", not "exactly", and trying to force an exact count with one window gets tangled in the many ways a window can be valid.

## The key observation

Define `f(k)` as the number of substrings containing every vowel and **at least** `k` consonants. Then the answer is `f(k) - f(k+1)`: every substring counted by both has at least `k+1` consonants, so the difference leaves exactly those with exactly `k`. And `f(k)` is a clean two-pointer count: for a fixed right end, validity ("all vowels present and at least `k` consonants") is upward closed in the start index, so valid starts form a prefix `[0, l-1]`.

## Approach

For a given threshold `k`, extend the window one character at a time, maintaining vowel counts and the consonant count `x`. While `x >= k` and all five vowels are present, remove the left character (decrementing `x` for a consonant, or the vowel count, deleting the vowel when it hits zero) and advance `l`. Then add `l` to the total. Compute `f(k)` and `f(k+1)` and subtract.

```text
f(k):
    ans = l = x = 0
    cnt = empty vowel counts
    for c in word:
        if c is a vowel: cnt[c] += 1
        else: x += 1
        while x >= k and len(cnt) == 5:
            d = word[l]
            if d is a vowel:
                cnt[d] -= 1
                if cnt[d] == 0: delete cnt[d]
            else:
                x -= 1
            l += 1
        ans += l
    return ans

return f(k) - f(k + 1)
```

The invariant is that `[l, r]` is the longest window ending at `r` that is still valid for the threshold: when the loop stops, either fewer than `k` consonants or a missing vowel remain, so no start at or after `l` works, while every start before `l` was valid when it was removed and stays valid (it only contains more characters). Hence `l` counts exactly the valid substrings ending at `r`. Summing over `r` gives `f`, and the difference gives exactly `k` consonants with all vowels present.

## Complexity

- **Time:** `O(n)` per call, `O(n)` total - each index is added and removed once; `n <= 250` here.
- **Space:** `O(1)` - at most five vowel counters.

## Edge cases

- `k = 0`: only the vowel condition remains; `x >= 0` is always true, so the window shrinks until a vowel disappears.
- No substring with all vowels (`"aeioqq"`): both `f` values are 0.
- `"aeiou"` with `k = 0`: exactly one substring qualifies.
- Consonants before, between and after the vowels are all counted by the prefix-of-starts argument.
- `f(k) - f(k+1)` can never go negative, since `f` is non-increasing in `k`.
