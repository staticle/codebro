We want the number of words in the shortest chain from `beginWord` to `endWord`, with each step changing one letter and every intermediate word drawn from `wordList`. DFS would explore exponentially many chains, and comparing every pair of words to build the graph costs `O(N^2 L)`. BFS on the implicit graph finds the shortest length directly, generating neighbours on demand.

## Approach

Put the dictionary in a set `words` and enqueue `beginWord`; `level` counts words in the current chain, starting at `1` for `beginWord`. Process the queue one level at a time (loop over the queue's current size):

- For a popped word, try all 26 letters at every position.
- If the mutation is not in `words`, skip it - either it is not a dictionary word, or it was already reached at an earlier or equal level.
- If it is `endWord`, return `level` (its discoverer's level plus one).
- Otherwise enqueue it and remove it from `words`, so each word is expanded once.

If the queue empties, return `0`.

```text
words = set(wordList)
q = [beginWord]; level = 1
while q:
    level += 1
    repeat len(q) times:
        p = pop q
        for each one-letter mutation t of p:
            if t not in words: continue
            if t == endWord: return level
            push t; remove t from words
return 0
```

BFS on an unweighted graph visits words in nondecreasing distance, so the first time `endWord` is generated, the level is the shortest chain length; a chain has distance + 1 words, which is what `level` counts. Every generated neighbour differs by one letter and belongs to the dictionary (the start word is seeded directly), so any reported chain is valid. If none is reported, BFS has exhausted the reachable component, so no chain exists.

## Complexity

- **Time:** `O(26 * N * L^2)` - each of up to `N` words is expanded once, `L` positions times 26 letters, and each candidate costs `O(L)` to build and look up.
- **Space:** `O(N * L)` for the set and the queue.

## Edge cases

- `endWord` missing from `wordList`: it is never generated, answer `0`.
- No path at all: the queue empties, answer `0`.
- `beginWord` one letter away from `endWord`: returns `2`.
- `beginWord` also appears in `wordList`: it is seeded directly and may be rediscovered once, but the set removal bounds the work and cannot shorten the answer.
- `L = 1`: every letter is one step away; the same loop handles it.
