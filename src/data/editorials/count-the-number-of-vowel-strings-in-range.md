Given an array of lowercase words and an inclusive index range `[left, right]`, count the words in that range that both start and end with a vowel - one of `a`, `e`, `i`, `o`, `u`. With at most 1000 words of at most 10 characters, the whole range can simply be scanned. The traps here are small but real: checking whether a word *contains* a vowel instead of whether it starts and ends with one (`"amy"` contains `a` but ends in `y`), scanning the whole array and forgetting the range bounds, or mishandling a one-letter word - `"u"` starts and ends with the same character and must count.

## Approach

- Put the five vowels in a set for constant-time membership tests.
- Iterate `i` from `left` to `right` inclusive.
- Increment the answer when `words[i][0]` and `words[i][-1]` are both in the set.

```text
vowels = {'a', 'e', 'i', 'o', 'u'}
ans = 0
for i = left..right:
    w = words[i]
    if w[0] in vowels and w[-1] in vowels:
        ans = ans + 1
return ans
```

The loop visits exactly the indices in `[left, right]`, and the counter increases exactly when the definition of a vowel string holds for that word. Hence the final count is the number of vowel strings in the range. For a one-letter word, `w[0]` and `w[-1]` are the same character; if it is a vowel both checks pass, which matches the definition, and if it is not, neither does.

## Complexity

- **Time:** `O(right - left + 1)`, at most `O(n)` - each word is checked in constant time because only its first and last characters matter.
- **Space:** `O(1)` - a five-element set.

## Edge cases

- One-letter vowel word `"u"`: first and last are the same character, counted once.
- One-letter consonant `"b"`: not counted.
- `"are"` starts with `a` and ends with `e`, so it counts; `"amy"` starts with a vowel but ends with `y` and does not.
- `left == right`: the range is a single word.
- `left == 0` or `right == n - 1`: the range touches an end of the array.
- Vowel strings outside the range must not be counted - only indices in `[left, right]` matter.
- No vowel strings at all: the answer is 0.
