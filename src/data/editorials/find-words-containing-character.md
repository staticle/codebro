We are given a list of words and one character `x`, and must return the indices of every word that contains `x`. The constraints are tiny - at most 50 words of at most 50 characters - so the only real question is whether to scan by hand or in nested loops. The naive trap is an unnecessary index loop over characters: every language here has a substring search (`in`, `includes`, `indexOf`), and the total work is only the sum of word lengths, at most 2500 characters. There is also nothing to deduplicate or sort: each word contributes at most one index, and returning indices in increasing order satisfies the "any order" note.

## Approach

- Walk the words together with their indices.
- Test whether `x` occurs in the word using the language's membership or substring search.
- Collect the index when it does.

```text
ans = []
for i from 0 to words.length - 1:
    if x occurs in words[i]:
        ans.append(i)
return ans
```

The loop examines every index exactly once and appends `i` exactly when `x` occurs in `words[i]`. Therefore `ans` contains no index whose word lacks `x`, and every index whose word contains `x` appears exactly once - the result is precisely the requested array, in ascending order. Ascending order is allowed because the problem accepts any order, and it is also the natural order of the scan.

## Complexity

- **Time:** `O(L)` where `L` is the total number of characters across all words - each word is searched once.
- **Space:** `O(1)` beyond the output array.

## Edge cases

- `x` appears in no word: returns an empty array.
- Every word contains `x`: returns all indices.
- A word of length 1: it contains `x` only if it equals `x`.
- Repeated identical words: each occurrence still gets its own index.
- `x` is a lowercase letter, so no case handling is needed.
- Words may be empty of the character in different positions; only presence matters, not where it occurs.
