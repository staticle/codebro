Given an array of words and two words that both occur in it, return the shortest index distance between their occurrences - but unlike the basic version, `word1` and `word2` may be the same. The array can hold `10^5` words, and a word can repeat many times. The naive trap is to collect all positions and test every pair, which is quadratic when both words are frequent. One pass keeping the last relevant position is enough.

## Approach

If the words differ, this is the standard two-position scan: remember the most recent occurrence of each and take the minimum `abs(i - j)` whenever both are known.

If the words are equal, both indices would collapse into one, so the scan changes shape: keep `j`, the previous occurrence of the word, and for each new occurrence `i`, measure `i - j` (consecutive occurrences are always increasing), then set `j = i`.

```text
ans = length(wordsDict)
if word1 == word2:
    j = -1
    for i, w in enumerate(wordsDict):
        if w == word1:
            if j != -1:
                ans = min(ans, i - j)
            j = i
else:
    i = -1
    j = -1
    for k, w in enumerate(wordsDict):
        if w == word1: i = k
        if w == word2: j = k
        if i != -1 and j != -1:
            ans = min(ans, abs(i - j))
return ans
```

For different words, the merged sequence of occurrences argument applies: a non-consecutive pair has an occurrence of one of the words between its endpoints, which forms a strictly shorter pair with one endpoint, so only consecutive pairs in merged order can be optimal - exactly the pairs the scan measures.

For equal words, any pair of occurrences `(p, q)` with `p < q` contains at least one consecutive occurrence pair `(r, r')` with `p <= r < r' <= q`, and `r' - r <= q - p`. So the minimum over consecutive occurrences equals the minimum over all pairs. The `i - j` difference is a valid distance precisely because occurrences are visited in increasing order.

## Complexity

- **Time:** `O(n)` - a single pass in either branch.
- **Space:** `O(1)` - two indices and the running minimum.

## Edge cases

- The word occurs exactly twice when `word1 == word2`: the gap between those two occurrences is the answer.
- The word occurs once when `word1 == word2`: no pair exists, but the problem guarantees two individual words, so this input cannot occur; the initial `ans = n` would be returned.
- Different words adjacent: answer `1`.
- Many repeats: only neighboring occurrences matter in both branches.
- The first and last occurrences: both are visited by the single pass.
- The answer is initialized to `n`, which is larger than any possible index distance.
