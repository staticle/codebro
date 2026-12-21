Given up to 100 patterns and a word, each at most 100 characters long, count how many patterns occur contiguously inside the word. With such small inputs the trap is over-engineering - building a suffix automaton or hand-writing KMP per pattern - or generating all O(|word|^2) substrings and comparing them against a set. The standard library's substring test already expresses the condition exactly.

## The key observation

A pattern p appears in word if and only if word contains p as a contiguous block, and every mainstream language ships an exact substring search (`in` in Python, `contains` in Java, `indexOf` in JavaScript). Summing that boolean over all patterns is the whole algorithm.

## Approach

- Start `ans = 0`.
- For each pattern, test whether it is a substring of word.
- Increment `ans` on success and return it.

```text
ans = 0
for p in patterns:
    if p occurs in word:
        ans += 1
return ans
```

`p in word` holds exactly when there is some index k with `word[k : k + len(p)] == p`, which is the definition of a substring. The loop visits every pattern once and adds one per match, so `ans` counts matching patterns - duplicates in the list included, as in the example `patterns = ["a","a","a"], word = "ab"` whose answer is 3.

## Complexity

- **Time:** `O(P * W * L)` in the worst case with a naive substring search, where P is the number of patterns, W the word length and L the maximum pattern length; at these limits this is trivially fast.
- **Space:** `O(1)` beyond the inputs.

## Edge cases

- A pattern longer than the word never matches.
- A pattern equal to the whole word matches.
- Repeated patterns each count separately.
- Single-character word and pattern still work.
- Only lowercase letters appear, so no case folding is needed.
