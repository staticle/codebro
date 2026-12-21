A binary string of even length is beautiful if it can be partitioned into even-length substrings that are each all `0`s or all `1`s. You may flip characters, and want the minimum number of flips. The trap is to think in terms of long runs or to search over partitions: the partition is free, so the definition should be simplified before counting anything.

## The key observation

A beautiful string is exactly one where every adjacent pair `(s[0],s[1]), (s[2],s[3]), ...` is equal.

If such a pairing holds, the string is beautiful: each pair is itself an even-length monochromatic substring. Conversely, in any valid partition every block has even length and starts at an even index (the sum of even lengths), so it covers whole pairs, and being monochromatic forces each covered pair to be equal.

The pairs are disjoint, and changing a character affects only its own pair, so each mismatched pair needs exactly one flip and one flip always fixes it. The answer is simply the number of mismatched pairs.

## Approach

Scan the string in steps of two and compare each character with its partner.

```text
ans = 0
for i from 1 to n-1 step 2:
    if s[i] != s[i-1]:
        ans += 1
return ans
```

Each mismatched pair contributes a necessary flip: a pair containing both `0` and `1` cannot belong to any monochromatic block, so at least one of its two characters must change. Each pair is independent, and flipping either character makes it `00` or `11`, which yields a beautiful string. Thus the count is both a lower bound and achievable, hence minimal.

## Complexity

- **Time:** `O(n)` - one pass over the string.
- **Space:** `O(1)` - a single counter.

## Edge cases

- `n = 2`: the answer is 0 if the two characters match, otherwise 1.
- Already beautiful strings such as `"0000"` or `"1100"` return 0.
- Alternating strings like `"1010"` have every pair mismatched and return $n/2$.
- Flipping one character never repairs two pairs, because pairs never share characters.
- The string length is guaranteed even, so the pairing always covers the whole string.
