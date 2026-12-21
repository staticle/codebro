`s` is a sequence of words separated by single spaces, and an anagram may permute the letters inside each word but may not move a word to another position. Count all distinct anagrams modulo $10^9+7$. With $|s| \le 10^5$, generating anagrams or using ordinary integer factorials is hopeless: the count is enormous, and a word may contain many repeated letters.

## The key observation

For one word of length $L$ with character counts $c_1,\dots,c_{26}$, the number of distinct permutations is the multinomial

$$
\frac{L!}{c_1!\,c_2!\cdots c_{26}!}.
$$

Words are independent - an anagram chooses a permutation of each word separately - so the answer is the product of these multinomials. The reference avoids a factorial table: while scanning a word, it multiplies `ans` by $1,2,\dots,L$ (forming $L!$) and `mul` by the running occurrence count of each character (forming $\prod c_i!$). The final division is a modular inverse, valid because $10^9+7$ is prime and every factor is smaller than it.

## Approach

Split `s` on spaces. For each word, keep a counter of characters seen so far and enumerate its characters with `i` starting at 1:

1. Increment the count of the current character.
2. Multiply `ans` by `i` modulo $10^9+7$.
3. Multiply `mul` by the new count modulo $10^9+7$.

After every word, `ans` holds the product of all word factorials and `mul` holds the product of all character-count factorials. Return `ans * mul^(MOD-2) mod MOD`, which is `ans` divided by `mul` in the field modulo `MOD`.

```text
MOD = 1_000_000_007
ans = mul = 1
for word in s.split(" "):
    cnt = empty counter
    for i, ch in enumerate(word, start = 1):
        cnt[ch] += 1
        ans = ans * i mod MOD
        mul = mul * cnt[ch] mod MOD
return ans * pow(mul, MOD - 2, MOD) mod MOD
```

For a word, after processing its first $i$ characters, `ans` has contributed $i!$ and `mul` has contributed the factorial of every current character count. At the end those are exactly the numerator and denominator of the multinomial. The multinomial counts distinct permutations because choosing positions for each letter overcounts identical copies by $c_i!$ for each letter. Multiplying over words counts independent choices, and Fermat's little theorem gives the inverse of the nonzero denominator modulo the prime.

## Complexity

- **Time:** $O(|s| + \log MOD)$ - one pass over the characters, plus a constant-size modular exponentiation.
- **Space:** $O(1)$ auxiliary - at most 26 counters; splitting the words is linear in the input.

## Edge cases

- A one-character word contributes $1!/1! = 1$.
- A word whose letters are all equal, such as `"aa"`, contributes one anagram.
- Repeated letters across different words are handled independently - word positions are fixed.
- A string with no spaces is just one word.
- The denominator is never $0$ modulo $MOD$: every factorial factor comes from a word length of at most $10^5$.
