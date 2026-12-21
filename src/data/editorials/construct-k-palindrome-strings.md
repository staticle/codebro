We must decide whether every character of `s` can be partitioned into exactly `k` non-empty palindromes. Two easy-to-miss constraints drive the answer: each palindrome can have at most one character with an odd frequency (its center), and no more than `k` palindromes can be formed because each is non-empty. The naive trap is to attempt an actual partition by search - exponential and unnecessary - or to check only that the length is at least `k` while ignoring parity. The reference solution reduces the whole question to counting odd frequencies.

## The key observation

If `o` characters have odd counts, any arrangement into palindromes needs at least `o` of them: each odd-count character must serve as the center of some palindrome, and one palindrome has only one center. Conversely, odd characters can be placed as centers and all remaining characters come in pairs that wrap around any center, so `o` palindromes always suffice. Splitting a palindrome into two (peel an equal pair off both ends, or split `"aa"` into `"a" + "a"`) raises the count by one, so every count from `o` up to `n = len(s)` is achievable.

## Approach

- If `n < k`, return `false` - `k` non-empty strings need at least `k` characters.
- Count frequencies of the 26 letters.
- Count how many frequencies are odd, `o`.
- Return `o <= k`.

```text
if len(s) < k: return false
cnt = frequency of each letter in s
o = number of values in cnt that are odd
return o <= k
```

The length check rejects the impossible "too many palindromes" side, and the parity check rejects the impossible "too many odd centers" side. Together they are exactly the condition `o <= k <= n`.

Necessity: a palindrome reads the same in both directions, so all of its characters except possibly the middle one pair up; it therefore contains at most one odd count. With `k` palindromes at most `k` odd counts can be absorbed, so `o <= k` is required, and `k <= n` is required because the pieces are non-empty.

Sufficiency: suppose `o <= k <= n`. Build one palindrome per odd character by placing it at the center and distributing all even pairs around the centers arbitrarily; this uses every character and yields `o` palindromes. While fewer than `k` exist, some palindrome has length at least 2 (since the total length `n >= k` exceeds the count), and splitting off a pair or halving `"aa"` produces one more palindrome without breaking the palindrome property. This reaches exactly `k`. Hence the predicate is both sound and complete.

## Complexity

- **Time:** `O(n)` - one pass to count, one pass over 26 letters.
- **Space:** `O(1)` - a fixed 26-entry table.

## Edge cases

- `k > len(s)`: immediately false, e.g. `s = "abc", k = 4`.
- `k = len(s)`: always true, every character is its own palindrome (example 3).
- `k = 1`: true exactly when at most one count is odd, i.e. `s` can be rearranged into one palindrome.
- `o > k`: false even when the length is large (example 2, where `"leetcode"` has six odd counts and `k = 3`).
- All counts even: `o = 0`, so any `k` from 1 to `n` works, including odd `k`.
