We are given elements that are powers of two, and one operation splits an element `2^j > 1` into two `2^(j-1)` pieces. We want a subsequence summing to `target` with as few splits as possible, or `-1` if no amount of splitting can produce it. Since splitting preserves the total, a total below `target` is impossible - and that is the only impossible case, because everything can be split down to ones. With values up to `2^30` and `target` up to `2^31`, the trap is to simulate the multiset (it can blow up to billions of ones) or to greedily split only the largest element.

## The key observation

Every element has exactly one set bit, so the array is a multiset of powers of two summarized by `cnt[b]` = how many `2^b` pieces we have. Splitting only moves value downward: a target bit `2^i` must be paid for by a piece of value at least `2^i`. So process the target's bits from low to high: a set bit `i` is cheapest if we already have a `2^i`; otherwise borrow the nearest available higher piece and split it down, costing one operation per level crossed.

## Approach

- If `sum(nums) < target`, return `-1`.
- Build `cnt[0..31]`.
- Walk `i` over the set bits of `target` in increasing order. Before paying bit `i`, normalize everything below it: `cnt[j+1] += cnt[j] // 2`, `cnt[j] %= 2` - two `2^j` pieces are worth one `2^(j+1)` and can never serve an already-satisfied lower bit.
- Find the smallest `j >= i` with a piece: while `cnt[j] == 0`, record the sibling half left behind at this level (`cnt[j] = 1`) and move up. Each level crossed is one split.
- Add `j - i` to the answer, consume the piece (`cnt[j] -= 1`), and reset `j` to `i`.

```text
if sum(nums) < target: return -1
cnt[b] = number of elements equal to 2^b
i = j = 0
ans = 0
loop:
    advance i to the next set bit of target
    if none: return ans
    while j < i:
        cnt[j + 1] += cnt[j] // 2
        cnt[j] %= 2
        j += 1
    while cnt[j] == 0:
        cnt[j] = 1      # sibling half of the piece borrowed from above
        j += 1
    ans += j - i
    cnt[j] -= 1
    j = i
    i += 1
```

The greedy is optimal because pieces below the current target bit are useless for it (splitting never combines), so the only choice is which higher piece to split; the nearest one crosses the fewest levels, and the leftover halves are exactly what the `cnt[j] = 1` bookkeeping records. The normalization is lossless: merging pairs upward preserves total value and only discards pieces that no pending bit can use.

## Complexity

- **Time:** `O(32n + 32^2)` - counting bits per element, then at most 32 target bits each walking at most 32 levels.
- **Space:** `O(32)` for the counters.

## Edge cases

- Sum below target: `-1` (e.g. `[1,32,1]`, target `35`).
- Exact match with no splits: `[1,2,8]`, target `11` returns `0`.
- Several small pieces can pay one bit after merging: `[1,1,1]`, target `3`.
- Duplicated powers and unsorted input are irrelevant, since only the multiset matters.
- A huge piece split all the way down: `[8]`, target `1` costs `3`.
