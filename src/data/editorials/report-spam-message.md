A message is spam if at least two of its words exactly equal some banned word - the same banned word occurring twice counts twice. Both arrays can hold 1e5 words, each of length at most 15. The traps are the nested scan, `O(|message| * |banned|)`, and substring or prefix matching instead of exact equality; deduplicating the message first is another subtle bug, since two equal words must count twice. For `message = ["hello","world","leetcode"]` and `bannedWords = ["world","hello"]` there are two matches, so the answer is true.

## Approach

- Put `bannedWords` into a hash set.
- Walk `message`, counting words contained in the set.
- Return true as soon as the count reaches 2 (the Java reference exits early), otherwise false.

```text
banned = set(bannedWords)
cnt = 0
for w in message:
    if w in banned:
        cnt += 1
        if cnt >= 2: return true
return false
```

Set membership is exactly word equality, and the counter increments per occurrence, not per distinct word, so `cnt >= 2` holds precisely when two message entries are banned - the definition of spam. Building the set also makes duplicate entries in `bannedWords` irrelevant. Early exit is safe because counts never decrease; the Python reference instead sums all matches and compares once, which yields the same number.

## Complexity

- **Time:** `O(|message| + |banned|)` expected - one hash lookup per word, with word lengths bounded by 15; sorting both arrays and merging would be `O(n log n)` and is unnecessary.
- **Space:** `O(|banned|)` for the set.

## Edge cases

- The same banned word twice in the message: true.
- Exactly one match: false.
- Duplicate words in `bannedWords`: still one set entry.
- A banned word never used in the message: ignored.
- Exact equality only: `"hello"` does not match `"helloworld"`.
- All message words distinct: at most one match, false.
