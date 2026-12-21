Define `f(s)` as how many times the lexicographically smallest character of `s` appears. For each query, count the words `W` with `f(query) < f(W)`. The naive traps are comparing the strings themselves instead of their `f`-values, and sorting each string to find its smallest character - a single 26-slot count is enough, and `f` is at most 10 because strings are short.

## Approach

- Write a helper `f`: count the letters of `s`, then return the first non-zero count scanning `'a'` to `'z'` - the first letter present is the smallest, and its count is the frequency.
- Compute `f` for every word and sort those values ascending.
- For each query `q` with `x = f(q)`, `bisect_right` finds how many sorted values are `<= x`; the number of words with `f(W) > x` is `len(words)` minus that.
- Collect one answer per query.

```text
f(s):
    cnt[26] = counts of s
    for c in "a".."z":
        if cnt[c] > 0: return cnt[c]

nums = sorted(f(w) for w in words)
answer = []
for q in queries:
    answer.append(len(words) - bisect_right(nums, f(q)))
return answer
```

The smallest character of `s` is the first letter with a non-zero count in alphabet order, so `f` returns exactly its frequency. Sorting `nums` makes `bisect_right` return the count of words whose value is `<= f(q)`; everything after that index has a strictly larger value, so the complement counts exactly `f(W) > f(q)` - the required condition. Each query is answered independently, so the output array is correct position by position.

## Complexity

- **Time:** $O(\sum |s| + W \log W + Q \log W)$ over all strings, since each `f` is $O(L + 26)$ with $L \le 10$.
- **Space:** $O(W)$ for the sorted word frequencies plus a constant count array.

## Edge cases

- No word larger than a query: `bisect_right` returns `W` and the answer is 0.
- All words larger: `bisect_right` returns 0 and the answer is `W`.
- Ties: words with `f(W) == f(q)` do not count, and `bisect_right` excludes them.
- A string like `"aaaa"` has `f = 4` - the smallest letter repeats.
- A one-letter word has `f = 1`.
- Duplicate words in the list are counted separately, as they are separate elements.
