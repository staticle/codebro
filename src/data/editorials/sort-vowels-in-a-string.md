Given a string of upper- and lowercase letters, rearrange it so that every consonant stays exactly where it was and the vowels appear in nondecreasing ASCII order. The vowels are `a, e, i, o, u` in either case; everything else is a consonant. The length can reach `10^5`, so repeated linear scans are fine but anything quadratic is not. The naive trap is sorting the vowels case-insensitively (or lowercasing them): ASCII puts all uppercase letters before all lowercase ones, so `E` must come before `e`, and `"lEetcOde"` becomes `"lEOtcede"`, not `"lEotcede"`. Another trap is sorting the whole string, which moves consonants.

## Approach

1. Collect every vowel of `s`, in order, keeping its original case.
2. Sort the collected characters by their ASCII code.
3. Walk `s` again with an index `j` into the sorted vowels; wherever the original character is a vowel, write `vowels[j++]`, otherwise keep the consonant.

```text
sortVowels(s):
    vowels = [c for c in s if lower(c) in {a, e, i, o, u}]
    sort vowels ascending
    chars = s as a mutable list
    j = 0
    for i in 0 .. length(chars) - 1:
        if lower(chars[i]) is a vowel:
            chars[i] = vowels[j]
            j += 1
    return join(chars)
```

The C reference skips the sort: it counts vowels in a 128-entry frequency array and refills vowel positions from the smallest bucket upward. Since the alphabet is fixed, that variant is `O(n)` - the same idea with counting sort instead of comparison sort. The other references sort the extracted list.

The invariant is that just before filling position `i`, `j` equals the number of vowel positions in `s[0..i-1]` and the first `j` sorted vowels have been written, in order, into exactly those positions. Initially `i = j = 0`. Each step either leaves a consonant untouched or writes the next smallest vowel and increments `j`, so the invariant is preserved. At the end every vowel position holds a vowel and the sequence of written vowels is sorted; consonant positions were never modified, and the multiset of vowels is preserved because each extracted vowel is written exactly once. That is precisely the two requirements of the problem.

## Complexity

- **Time:** `O(n log n)` with comparison sorting (only the vowels are sorted); `O(n)` with the 128-bucket counting variant.
- **Space:** `O(n)` for the extracted vowels and the mutable character list; the counting variant needs only `O(1)` extra beyond the output.

## Edge cases

- No vowels (`"lYmpH"`): the list is empty and the string is returned unchanged.
- All vowels: the whole string comes back sorted, uppercase before lowercase.
- Mixed case matters: `A < E < I < O < U < a < e < i < o < u` in ASCII.
- A single character: nothing to reorder.
- Repeated vowels: duplicates are indistinguishable after sorting.
- `y` is a consonant - only `aeiou` count, in either case.
- The vowels keep their original case; only their positions change.
