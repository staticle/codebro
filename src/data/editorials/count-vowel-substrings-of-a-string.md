A vowel substring is made only of `a e i o u` and contains all five. With `word.length <= 100`, the intended solution is plain quadratic enumeration: for each start, extend right while the characters stay vowels, track which vowels have been seen, and count whenever the set holds all five. The naive traps are rebuilding the set for every substring, which is cubic, or reaching for a sliding window for "exactly five distinct" - correct but far easier to get wrong than just enumerating.

## Approach

For each starting index `i`, keep one set `seen` and extend the end `j` to the right. Stop at the first consonant, add each vowel to `seen`, and add one to the answer whenever `seen` has size five. The set is shared across all extensions of the same start, so each character is added once per start.

```text
vowels = {a, e, i, o, u}
ans = 0
for i in 0 .. n - 1:
    seen = empty set
    for j in i .. n - 1:
        if word[j] not in vowels: break
        seen.add(word[j])
        if |seen| == 5: ans += 1
return ans
```

For a fixed start `i`, the inner loop visits exactly the vowel-only substrings beginning at `i`, shortest first: once a consonant is met, every longer substring contains it, so the break loses nothing, and before that each `j` is one candidate. At that point `seen` is precisely the set of characters in `word[i..j]`, so `|seen| == 5` is exactly the condition that all five vowels occur. Every vowel substring has a unique start, so it is examined exactly once and counted exactly once.

## Complexity

- **Time:** `O(n^2)` - each start scans at most the vowels that follow it.
- **Space:** `O(1)` - the set holds at most five entries.

## Edge cases

- No vowels at all: the inner loop breaks immediately everywhere, answer 0.
- Only four of the five vowels present: never counted.
- Repeated vowels: `aeiouu` counts both `aeiou` and `aeiouu`, because the set stays full after the fifth vowel.
- A consonant ends the current start's run, but the next start may begin right after it.
- `y` is not a vowel here.
- A single character: 1 if it is a vowel, else 0.
