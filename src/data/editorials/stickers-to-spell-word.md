Spell `target` by cutting letters out of sticker words, reusing each sticker as often as needed, and return the minimum number of stickers required, or `-1` when it is impossible. The decisive constraint is the target length (at most 15), so the positions already covered fit in a 15-bit mask and the whole state space is at most $2^{15}$. The naive trap is greed: always using the sticker that covers the most missing letters looks optimal but is not, because covering common letters now can leave an awkward rare letter for later.

## Approach

The reference solution runs breadth-first search over masks of covered target positions.

1. Number the target positions `0..n-1`. A state is a bitmask; the start is `0` and the goal is `(1 << n) - 1`.
2. Process the queue level by level. Every mask in one level is reachable with the same number of stickers, and the level counter starts at zero.
3. For a mask and a sticker, count the sticker's letters. Scan the target left to right; whenever position `i` is not yet covered and its letter still has a copy available, set bit `i` and spend that copy. Extra copies, and letters not in the target, are ignored.
4. If the resulting mask has never been seen, mark it seen and enqueue it.
5. Return the level as soon as the goal mask is dequeued. If the queue empties without reaching it, return `-1`.

```text
n = len(target); goal = (1 << n) - 1
queue = [0]; seen = {0}; used = 0
while queue is not empty:
    for each mask in the current level:
        if mask == goal: return used
        for each sticker:
            count = letter frequencies of sticker
            next = mask
            for i in 0..n-1:
                if bit i of mask is 0 and count[target[i]] > 0:
                    count[target[i]] -= 1
                    next |= 1 << i
            if next not in seen:
                seen.add(next); enqueue(next)
    used += 1
return -1
```

The BFS invariant is that when level `d` finishes, every mask reachable with `d + 1` stickers has been enqueued, and each mask is first enqueued at its shortest sticker distance. The per-sticker greedy step is safe because only the multiset of remaining letters matters: positions holding the same letter are interchangeable, so spending a copy on the leftmost uncovered occurrence rather than another occurrence of the same letter yields a mask with identical future possibilities. Hence no optimal continuation is lost, and the first level containing the full mask is the minimum sticker count.

## Complexity

- **Time:** $O(2^n \cdot S \cdot n)$ where $n \le 15$ is the target length and $S$ the number of stickers; each of at most $2^n$ masks tries every sticker and scans the target. A mask is expanded once.
- **Space:** $O(2^n)$ for the visited array and the queue.

## Edge cases

- A target letter missing from every sticker makes its bit unreachable, so the BFS exhausts and returns `-1`.
- One sticker already containing all target letters gives answer `1`.
- Repeated letters in the target need one copy each; duplicates are tracked per occurrence.
- Stickers with irrelevant letters are harmless because surplus letters are simply ignored.
- `n = 1`: the answer is `1` if some sticker has that letter, otherwise `-1`.
