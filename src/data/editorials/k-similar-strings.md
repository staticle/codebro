Given two anagrams `s1` and `s2`, find the minimum number of swaps of two positions in `s1` needed to make it equal `s2`. With `n <= 20` and only six possible letters, the naive trap is trying every pair of positions at every step - the search tree has up to `n!` leaves - or greedily fixing mismatches, which is not optimal: one swap can fix two positions at once, and choosing badly costs extra swaps.

## The key observation

Swaps can be reordered, so some optimal sequence can be assumed to fix the leftmost mismatch at each step. Let `i` be the first index with `s[i] != s2[i]`. The character `s2[i]` sits at some index `j > i`, and swapping `i` with `j` is a sensible move. There is no point swapping with a `j` where `s[j] == s2[j]`: that position is already correct, and the swap would only break it.

## Approach

Run breadth-first search over strings, with the swap count as the depth.

- Start with `s1` in a queue and in a visited set.
- Process the queue one level at a time.
- For a dequeued string `s`, return the current depth if it equals `s2`.
- Otherwise find the first mismatch `i`.
- For every `j > i` with `s[j] == s2[i]` and `s[j] != s2[j]`, swap positions `i` and `j` and enqueue the result if unseen.
- Increment the depth after finishing the level.

```text
q = [s1]
seen = {s1}
d = 0
while q is not empty:
    for each s in the current level:
        if s == s2: return d
        i = first index with s[i] != s2[i]
        for j in i+1 .. n-1:
            if s[j] == s2[i] and s[j] != s2[j]:
                t = s with s[i], s[j] swapped
                if t not in seen:
                    seen.add(t)
                    q.push(t)
    d += 1
```

BFS is correct because every edge is one legal swap and levels are explored in increasing swap count, so the first time `s2` is reached it is at minimum distance. The visited set removes duplicate states, and every state is an anagram of `s2` since swaps only move letters. The pruning preserves optimality: in an optimal sequence, look at the leftmost mismatch `i`. The character `s2[i]` must eventually land at `i` through a swap with some `j`, and swaps involving `i` can be commuted to the front, so there is an optimal sequence whose first swap is `i` with the position holding `s2[i]`. If `s[j] == s2[j]` already, swapping it out cannot reduce the remaining work because it breaks a fixed position, so excluding those `j` loses no optimal path.

## Complexity

- **Time:** `O(S * n)` where `S` is the number of distinct strings reached; each state costs `O(n)` to find `i` and generate successors. `S` is exponential in `n` in the worst case, but the six-letter alphabet, the pruning and `n <= 20` keep it small.
- **Space:** `O(S * n)` for the visited set and queue of strings.

## Edge cases

- `s1 == s2`: returns 0 at depth 0.
- Duplicate letters: several `j` may match `s2[i]`; all are tried.
- A 3-cycle (`abc` to `bca`): 2 swaps.
- Two mutually displaced letters (`ab` to `ba`): one swap fixes both positions.
- Strings differing everywhere: each step still fixes only the leftmost mismatch, so the depth grows with the cycle structure.
- `n = 1` with equal strings: already handled by the depth-0 check.
