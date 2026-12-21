Sum, over every substring, of the number of vowels inside it. `word` can have $10^5$ characters, so enumerating substrings and counting vowels per substring is hopeless, and even prefix sums leave $O(n^2)$ work. The way in is to stop summing over substrings and sum over vowels instead.

## The key observation

A vowel at position `i` contributes 1 to exactly those substrings that contain it. Choosing a substring is choosing a start `l <= i` and an end `r >= i`, and the two choices are independent: `i + 1` possible starts and `n - i` possible ends, hence `(i + 1) * (n - i)` substrings. The total is the sum of that product over vowel positions - consonants contribute nothing.

## Approach

One pass over the string, adding the contribution of each vowel. No substring is ever materialized.

```text
n = len(word)
ans = 0
for i, c in enumerate(word):
    if c in "aeiou":
        ans += (i + 1) * (n - i)
return ans
```

Exchange the order of summation: the total number of vowels over all substrings equals the sum, over positions, of the number of substrings containing that position. Each inner count is exactly `(i + 1) * (n - i)` by the independent start/end choice, and it is zero for consonants. The loop computes precisely this sum, so it equals the required total: every substring is weighted once for each vowel it contains.

## Complexity

- **Time:** `O(n)` - one pass.
- **Space:** `O(1)`.
- The maximum answer is $\sum_{i=0}^{n-1}(i+1)(n-i) = n(n+1)(n+2)/6 \approx 1.7 \times 10^{14}$ at $n = 10^5$, so 64-bit arithmetic is required: a `long`, a Python int, or a JS number (still exact below $2^{53}$).

## Edge cases

- No vowels: answer 0.
- A single vowel character: 1.
- All vowels: the closed form $n(n+1)(n+2)/6$.
- A vowel at either end: it is contained in exactly `n` substrings, since one of the two choices is forced.
- Uppercase letters would not match `'aeiou'`, but the constraints promise lowercase only.
