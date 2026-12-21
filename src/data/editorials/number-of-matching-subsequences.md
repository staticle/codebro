Given a long string `s` and a list of `words`, count how many words are subsequences of `s` - each word's characters must appear in `s` in order, not necessarily contiguously. With `|s|` up to $5 \cdot 10^4$ and up to 5000 words of length 50, the obvious loop (run a two-pointer match of every word against `s`) does about $10^{10}$ character comparisons in the worst case, which is far too slow.

The waste is that every word rescans `s` from the beginning. Instead, advance all words simultaneously while scanning `s` once.

## The key observation

At any moment a partially matched word only needs one thing: the next character it is waiting for. When the scan of `s` reaches character `c`, exactly the words waiting for `c` can advance by one position; every other word must wait. So group the words into 26 queues keyed by their next needed character, and each character of `s` drains one queue.

## Approach

1. Bucket every word by its first character.
2. Scan `s` left to right. For character `c`, take the current queue for `c` and process only the words that were in it before this character arrived. For each: if its length is one, it is fully matched - count it; otherwise push the remaining suffix into the queue of its new first character.
3. Return the count.

The snapshot matters. A word waiting for `c` whose next character is again `c` (think `"aa"` against a single `a`) must not be processed twice against the same occurrence of `c`. Draining the queue into a fresh one guarantees each occurrence advances each waiting word at most once. The `go` reference makes this explicit by setting the bucket to `nil` before iterating the saved slice; `python3` uses a deque and pops exactly the original length.

```text
queues = 26 empty queues
for w in words:
    queues[w[0]].push(w)

ans = 0
for c in s:
    q = queues[c]
    queues[c] = empty
    for w in q:
        if len(w) == 1:
            ans += 1
        else:
            queues[w[1]].push(w[1:])

return ans
```

After processing a prefix of `s`, every queued suffix belongs to a word whose consumed prefix is a subsequence of that prefix of `s`, and its first character has not yet been matched. A word is counted exactly when its final character is consumed, which happens only if all its characters were matched in order - that is, exactly when it is a subsequence. Conversely, any word that is a subsequence has its characters matched in order at occurrences in `s`, so it advances on each and is counted once. No word is counted twice because it leaves the queues when counted.

## Complexity

- **Time:** $O(|s| + \sum |words[i]|)$ - each character of each word is consumed exactly once, and each character of `s` drains its bucket once.
- **Space:** $O(\sum |words[i]|)$ - the queues together hold the unconsumed suffixes (the `cpp` version copies suffixes with `substr`; `go` slices share the backing string).

## Edge cases

- Repeated letters such as `"bb"`: needs two separate `b` occurrences; the queue machinery waits correctly.
- A word longer than `s`: cannot complete; its suffix stays queued.
- Single-character words: counted the first time their character appears.
- Characters of `s` that no word needs: their queue is empty and nothing happens.
- A word equal to `s`: consumed exactly once, counted once.
- Duplicate words in `words`: each copy is tracked separately and counted separately.
