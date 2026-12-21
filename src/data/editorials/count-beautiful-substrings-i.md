We need the number of substrings with equal vowel and consonant counts whose product of counts is divisible by `k`. With `n <= 1000` there are about `5 * 10^5` substrings, so an `O(n^2)` scan is fast enough; the naive trap is recomputing counts for each substring from scratch, which is `O(n^3)`. Fixing the left end and extending the right end one character at a time updates the vowel count in `O(1)`, and the consonant count follows from the length.

## Approach

- Treat `a, e, i, o, u` as vowels; everything else is a consonant.
- For each start `i`, keep `vowels = 0` and extend `j` from `i` to the end.
- On each step, increment `vowels` if `s[j]` is a vowel; then `consonants = (j - i + 1) - vowels`.
- If `vowels == consonants` and `vowels * consonants % k == 0`, increment the answer.

```text
ans = 0
for i in 0..n-1:
    vowels = 0
    for j in i..n-1:
        if s[j] is a vowel:
            vowels += 1
        consonants = (j - i + 1) - vowels
        if vowels == consonants and (vowels * consonants) mod k == 0:
            ans += 1
return ans
```

For a fixed `i`, the inner loop visits every `j >= i` exactly once, and at that moment `vowels` is exactly the number of vowels in `s[i..j]` (it was correct for `s[i..j-1]` and the new character is added), while `consonants` is the length minus that count. So the test is applied to every substring exactly once, and only when it is beautiful. Every pair `(i, j)` belongs to one substring, so there is no double counting.

## Complexity

- **Time:** `O(n^2)` - about `n(n+1)/2` substring checks, each `O(1)`.
- **Space:** `O(1)` beyond the vowel lookup.

## Edge cases

- `k = 1`: the product condition is always true, so only `vowels == consonants` matters.
- Odd-length substrings can never qualify, since `vowels == consonants` forces an even length.
- No vowels, or no consonants: only equal counts matter, so an all-vowel string has no beautiful substring.
- `k` larger than any product: only substrings whose product is a multiple of `k` count, often none.
- A single character is never beautiful, since one count is 1 and the other 0.
