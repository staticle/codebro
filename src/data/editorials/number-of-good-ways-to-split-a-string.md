A split of `s` into a non-empty left part and a non-empty right part is good when both parts contain the same number of distinct letters. With `s` up to `10^5` characters there are that many split points, and the naive trap is recomputing distinct counts for each split - `O(n^2)`, or at best a pass over 26 letters per split. Sliding the split point one step to the right changes only one character's side, so both distinct counts can be maintained incrementally.

## The key observation

Start with the whole string on the right. Moving the split past position `i` moves `s[i]` from right to left: the left set gains it, and the right frequency table loses one copy, dropping the letter from the right's distinct count when its count reaches zero. At every boundary we can compare the left distinct count with the right distinct count in constant time.

## Approach

1. Build a frequency map of every character in `s` - this describes the right part before any split.
2. Keep `vis`, the set of characters already moved to the left, initially empty.
3. For each character `c` of `s` in order: add `c` to `vis`, decrement `cnt[c]`, and erase `c` from `cnt` when its count hits zero.
4. After the move the left part is `s[0..i]` and the right part is `s[i+1..]`; add `1` to the answer when `|vis| == |cnt|`.
5. Return the answer.

```text
cnt = frequency of every character in s
vis = empty set
ans = 0
for c in s:
    vis.add(c)
    cnt[c] -= 1
    if cnt[c] == 0:
        remove c from cnt
    if |vis| == |cnt|:
        ans += 1
return ans
```

The invariant is that after processing position `i`, `vis` is exactly the set of letters in `s[0..i]` and `cnt` holds exact positive counts of `s[i+1..]`, so `|cnt|` is its distinct count. The condition `|vis| == |cnt|` is therefore literally the definition of a good split at that boundary. The loop visits every boundary from `0` to `n-1`; the last one leaves the right part empty, where `|cnt| = 0` while `|vis| >= 1`, so it never counts - matching the requirement that both parts be non-empty. Every valid boundary `0..n-2` is tested exactly once.

## Complexity

- **Time:** `O(n)` - one pass; hash operations are `O(1)` expected, and the alphabet is only 26 letters.
- **Space:** `O(1)` - at most 26 entries in each structure.

## Edge cases

- `n = 1`: no split is possible; returns `0`.
- `"abcd"`: only `"ab" | "cd"` is balanced; returns `1`.
- `"aaaa"`: every split has one distinct letter on each side; returns `n - 1`.
- `"aacaba"`: returns `2` (`"aac" | "aba"` and `"aaca" | "ba"`).
- All distinct letters: only the middle split balances, and only for even `n`.
