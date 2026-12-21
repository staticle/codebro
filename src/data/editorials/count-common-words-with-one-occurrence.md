Given two string arrays, count the words that appear exactly once in **each**. Lengths are at most 1000, so the naive trap is a nested loop that recounts occurrences for every pair - `O(n * m)` with a scan inside - or, worse, counting a word that is unique in one array but repeated (or absent) in the other.

## The key observation

Only frequencies matter, and each word's verdict depends on exactly two numbers: its count in `words1` and its count in `words2`. Two hash maps answer every word in constant time, and the whole problem becomes one pass over the distinct words of either array.

## Approach

Build a frequency map for each array, then iterate the entries of the first: count a word when its first frequency is 1 and its second frequency is also 1.

```text
cnt1 = frequencies of words1
cnt2 = frequencies of words2
ans = 0
for w, v in cnt1:
    if v == 1 and cnt2[w] == 1:
        ans += 1
return ans
```

A word `w` is counted iff `cnt1[w] == 1` and `cnt2[w] == 1`, which is exactly the required condition "appears exactly once in each array". Iterating `cnt1` covers every word that can qualify: any word absent from `words1` has frequency 0 there, so it fails the first test anyway. Words present only in `words2` are never visited and correctly ignored, and the lookup `cnt2[w]` defaults to 0 when missing. Each qualifying word contributes exactly once because the maps are keyed by distinct strings.

## Complexity

- **Time:** `O(|words1| + |words2|)` expected - one pass to build each map, one pass over distinct words (hash lookups).
- **Space:** `O(|words1| + |words2|)` for the two frequency maps.

## Edge cases

- No shared words: every lookup misses, answer `0`.
- A word appears once in `words1` but not in `words2`: the default `0` rejects it.
- A word appears once in `words1` but three times in `words2`: rejected by the second count.
- Duplicated in both arrays: rejected by the first count.
- Identical arrays with a unique word: still counted once.
- `words1` and `words2` can contain the same word at different multiplicities - the two maps are independent.
