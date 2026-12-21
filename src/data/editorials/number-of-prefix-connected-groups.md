Two words are prefix-connected when their length-`k` prefixes are equal, and the task counts connected groups that contain at least two words. The naive trap is checking pairs: $O(W^2)$ string comparisons over the whole array. The way out is that prefix equality is an equivalence relation - reflexive, symmetric and transitive - so "groups" collapse into buckets keyed by prefix.

## Approach

Count occurrences of each length-`k` prefix in a hash map, skipping words shorter than `k`, which have no prefix to share and can never connect to anything. The answer is the number of buckets with count at least 2.

```text
cnt = empty map
for w in words:
    if len(w) >= k:
        cnt[w[0..k-1]] += 1
return number of values in cnt that are > 1
```

Correctness: two words are prefix-connected if and only if they land in the same bucket, so any set of words that is pairwise prefix-connected lies entirely inside one bucket; conversely every collection of words sharing a bucket is pairwise prefix-connected. Groups with at least two words therefore correspond exactly to buckets with at least two words, and counting qualifying buckets counts groups. Duplicate strings count as distinct words by the problem statement, so identical strings still increment their bucket, and words with length less than `k` are ignored entirely and never contribute to any bucket.

## Complexity

- **Time:** $O(\sum |words_i|)$ expected - each prefix slice costs $O(k)$ and total slicing is bounded by the input size; hash operations are $O(1)$ expected.
- **Space:** $O(D)$ for $D$ distinct prefixes, with $D$ at most the number of words.

## Edge cases

- Every word shorter than `k`: no bucket forms and the answer is 0.
- All words identical with length at least `k`: one bucket, so the answer is 1.
- A word of length exactly `k` has its whole string as the prefix and participates normally.
- A bucket of size exactly 2 counts as one group; three words sharing a prefix count once, not three times.
- Duplicates matter: `["bat", "bat"]` forms a group even though the strings are identical.
