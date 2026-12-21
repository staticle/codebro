Two single-spaced sentences are similar if an arbitrary, possibly empty, sentence can be inserted into one of them - with spaces - to obtain the other. Insertion adds a contiguous block of words; it never deletes or reorders. The trap is to reach for edit distance or a common-subsequence check: a subsequence ignores contiguity and would accept words scattered through the sentence.

## The key observation

If `s2` is obtained by inserting a block into `s1`, then the words of `s2` are a prefix of `s1`'s words, the block, and a suffix of `s1`'s words. So the shorter sentence must match a prefix and a suffix of the longer one, and the unmatched middle is exactly the inserted block. It is enough to measure the longest matching prefix and the longest matching suffix.

## Approach

- Split both sentences into word arrays and swap them so `w1` is the longer one.
- Count the longest matching prefix from the left.
- Count the longest matching suffix from the right.
- The sentences are similar iff the two counts cover the shorter sentence: `i + j >= n`.

```text
w1 = words(sentence1)
w2 = words(sentence2)
if len(w1) < len(w2): swap(w1, w2)
m = len(w1)
n = len(w2)
i = 0
while i < n and w1[i] == w2[i]:
    i += 1
j = 0
while j < n and w1[m - 1 - j] == w2[n - 1 - j]:
    j += 1
return i + j >= n
```

If the sentences are similar, some split `p` of the shorter has its first `p` words matching a prefix of the longer and its last `n - p` words matching a suffix. Maximal `i` and `j` then satisfy `i >= p` and `j >= n - p`, so `i + j >= n`. Conversely, if `i + j >= n`, pick `p` with `n - j <= p <= i`. The first `p` words match because `p <= i`, and the remaining `n - p <= j` words match the suffix, so inserting the longer sentence's middle block after position `p` produces it. The two directions meet.

## Complexity

- **Time:** `O(m + n)` - splitting plus one pass from each end.
- **Space:** `O(m + n)` - the word arrays (the scans themselves use `O(1)`).

## Edge cases

- Identical sentences: the prefix scan covers everything, or the suffix does.
- One word versus many: similar iff the single word is the first or last word.
- An empty insertion is allowed, so equality always counts.
- The shorter sentence may match entirely as a prefix, entirely as a suffix, or overlap in both.
- Case matters: `Eating` and `eating` are different words.
- Argument order is irrelevant because the code swaps to make `w1` longer.
