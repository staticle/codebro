Given words and range queries `[l, r]`, count the words in each range that both start and end with a vowel. Words and queries are up to `10^5`, so scanning each range re-checks up to `10^10` words in the worst case; the expensive part is doing the same work again for every query.

## The key observation

Whether a word qualifies depends only on its first and last character, so precompute the sorted list of qualifying indices once. A query `[l, r]` then asks how many entries of that sorted list lie in an interval - two binary searches, or equivalently a prefix-sum array.

## Approach

- Collect `nums = [i for i, w in enumerate(words) if w[0] in vowels and w[-1] in vowels]`.
- For each query, compute `upper_bound(nums, r) - lower_bound(nums, l)`.
- `lower_bound(l)` counts entries `< l`; `upper_bound(r)` counts entries `<= r`.

```text
vowels = {'a','e','i','o','u'}
nums = []
for i, w in enumerate(words):
    if w[0] in vowels and w[-1] in vowels:
        nums.push(i)

ans = []
for (l, r) in queries:
    ans.push(upper_bound(nums, r) - lower_bound(nums, l))
return ans
```

`nums` is strictly increasing because it is built in index order, and it contains exactly the qualifying indices. For any threshold `x`, `lower_bound(x)` is the number of entries smaller than `x`, and `upper_bound(r)` is the number of entries at most `r`. Their difference therefore counts entries `>= l` and `<= r`, which is exactly the qualifying words inside `[l, r]`. Each query is independent, so returning the differences in query order is correct. A prefix-sum array over words yields the same answers in `O(1)` per query; the reference instead pays for two binary searches and avoids a per-position counter.

## Complexity

- **Time:** `O(W + Q log W)` - one pass over the words, two binary searches per query.
- **Space:** `O(W)` for the index list, plus the output.

## Edge cases

- No qualifying words: every query returns `0` (searches on an empty list).
- Single-letter words: first and last character coincide, so one vowel check decides.
- `l = r`: the answer is `0` or `1`.
- Full-range query `[0, W-1]`: returns the size of `nums`.
- All words qualify: answers are simply `r - l + 1`.
- A non-vowel at either end disqualifies the word; both ends must be vowels.
