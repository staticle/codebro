Same task as version I - count substrings with every vowel at least once and exactly `k` consonants - but now `word` has up to `2 * 10^5` characters, so the `O(n^2)` enumeration that was acceptable before is out: ten billion substring checks. The answer itself can be quadratic (about `2 * 10^10`), so the accumulator must be 64-bit in every typed language. The algorithm has to stay linear and count in bulk.

## The key observation

Counting "exactly `k`" directly is awkward because a window can satisfy the vowel condition in many overlapping ways. Instead count "at least `k`" with a two-pointer window and subtract: if `f(k)` is the number of substrings with all five vowels and at least `k` consonants, then `f(k) - f(k+1)` keeps precisely the substrings with exactly `k` consonants. For each right end, the starts that satisfy "all vowels and at least `k` consonants" form a prefix, so one left pointer suffices.

## Approach

Maintain vowel counts in a map holding only present vowels, and `x`, the number of consonants in the window. For each character, update the counts, then shrink while the window is valid for threshold `k` - `x >= k` and the map has five entries - deleting a vowel when its count reaches zero. Afterwards `l` is the number of valid starts, so add it to the total. Run this for `k` and `k+1` and return the difference; the Java and Go references return `long`/`int64` for the same reason.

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

The invariant is that `[l, r]` is the maximal valid window ending at `r`: after shrinking, the window fails the threshold test, so any later start fails too (it has an even smaller multiset), while any earlier start was valid when removed and remains valid (it has a superset). Thus `l` is exactly the count of qualifying substrings ending at `r`. Summing over `r` yields `f(k)`, and the subtraction isolates the exact consonant count. Each index enters and leaves the window once, which is the linear bound the memory limit demands; the only storage is the input and at most five counters.

## Complexity

- **Time:** `O(n)` - two passes, amortized constant work per character.
- **Space:** `O(1)` extra - at most five vowel counters.

## Edge cases

- `k = 0`: the consonant condition is vacuous; the window must still contain all vowels.
- Very long runs of one vowel: the window grows without being valid, and `l` stays 0.
- The answer can exceed 32-bit range, so `int` in Java/C++ would overflow - the references use `long long`/`long`.
- `f(k) - f(k+1)` is always non-negative because `f` is non-increasing.
- A word missing a vowel gives `f(k) = f(k+1) = 0`.
