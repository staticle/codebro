We must support a stream of characters and, after each new character, report whether any non-empty suffix of the stream so far is one of up to 2000 given words, each at most 200 characters, over at most $4 \cdot 10^4$ queries. The naive check - for every word, compare it against the end of the stream - costs $O(words \cdot length)$ per query, around $10^{10}$ operations overall. Hashing every suffix is no better, since building the suffixes alone is quadratic in the stream length. The reference reverses the problem and uses a trie.

## The key observation

A suffix of the stream, read backwards, is a prefix of the reversed stream. So if every word is inserted into a trie in reverse, then answering a query is just walking the reversed recent stream through the trie: every trie node reached after `t` steps represents the last `t` characters, and an end marker there means that suffix is a word.

## Approach

Insert each word into a trie character by character from its last character to its first, marking the final node. Keep a buffer of the most recent characters - at most 201, one more than the longest word, so that older characters can be discarded safely. On each query, append the letter, trim the buffer, then walk the trie from the root over the buffer in reverse order: return `true` on the first node marked as a word end, and `false` if the buffer runs out or an edge is missing.

```text
insert(word):
    node = root
    for ch in reverse(word):
        node = node.children[ch] or new node
    node.isEnd = true

query(letter):
    buffer.push(letter)
    if len(buffer) > 201: drop the oldest character
    node = root
    for ch in reverse(buffer):
        node = node.children[ch]
        if node is null: return false
        if node.isEnd: return true
    return false
```

Walking the trie matches progressively longer suffixes of the stream: after consuming `t` reversed characters we are at the node representing the reversed last `t` characters. The walk returns `true` exactly when some node on this path is an end marker, i.e. when some suffix of the stream is a word; if an edge is missing, no longer suffix can match either, because every longer suffix would have to pass through that edge. The buffer limit is safe because no word is longer than 200 characters, so no suffix longer than 201 can ever be needed.

## Complexity

- **Time:** $O(L)$ per query, where $L \le 200$ is the longest word; building the trie is $O$ of the total characters of all words.
- **Space:** $O$ of the total characters for the trie, plus $O(L)$ for the stream buffer.

## Edge cases

- A word longer than the stream so far: the walk exhausts the buffer and returns `false`.
- Single-character words: matched after one step.
- Words that are suffixes of other words (`"b"` and `"ab"`): end markers exist at several depths, and the walk stops at the first match.
- A stream longer than 201: old characters are dropped, which is safe because no word reaches them.
- Repeated characters: the trie path simply repeats, and no match is missed.
