Count the distinct substrings in which every digit that occurs does so the same number of times. With `|s| <= 1000` there are about half a million substrings, and both requirements are easy to get wrong: recounting digits per substring is cubic, and counting valid occurrences instead of distinct strings overcounts repeats such as the two copies of `"12"` in `"1212"`.

## Approach

- Build `presum[i+1][d]` = occurrences of digit `d` in `s[0..i]`, by copying the previous row and incrementing the current digit. Any substring's count vector is then a difference of two rows.
- Enumerate every index pair `(i, j)` with `i <= j`. For that substring, insert each nonzero digit count into a set; it qualifies iff the set ends with at most one element. The check can exit early as soon as two distinct counts appear.
- If it qualifies, add the substring text itself to a set of strings, and return that set's size.

```text
presum[0] = [0] * 10
for i, c in s:
    presum[i+1] = copy of presum[i]
    presum[i+1][c] += 1

seen = empty set
for i = 0..n-1:
    for j = i..n-1:
        counts = { presum[j+1][d] - presum[i][d] for d in 0..9, if > 0 }
        if |counts| <= 1:
            seen.add(s[i..j])
return |seen|
```

The prefix-count difference is exactly the multiset of digits in `s[i..j]`, so the set of positive counts is exactly the set of frequencies of the digits that occur. All occurring digits are equally frequent iff that set has size at most one (a single digit trivially qualifies). Every substring is enumerated exactly once as an index pair, and storing the strings in a set collapses repeated occurrences of the same text, so the final size is the number of distinct qualifying substrings.

## Complexity

- **Time:** `O(n^2 * 10)` for the checks, plus `O(n^3)` worst case for materializing and hashing qualifying substrings (up to `O(n)` each) - the reference's trade-off at `n <= 1000`.
- **Space:** `O(n^2)` for the set of distinct substrings plus `O(10n)` for the prefix table.

## Edge cases

- One character: always valid, answer 1.
- All digits equal: every substring qualifies, answer `n(n+1)/2`.
- A substring with a single distinct digit always qualifies, so every single character counts.
- Repeated text, as in `"1212"`, is counted once.
- Digits absent from a substring are ignored rather than counted as zero-frequency.
