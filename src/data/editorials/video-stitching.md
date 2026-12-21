Clips are intervals, may be cut freely, and must cover `[0, time]` using as few clips as possible. Times are tiny (at most 100), but the naive trap is sorting and greedily taking the longest clip: a long clip can start too late, or the greedy choice can skip the bridge that the next segment needs. The reliable greedy is the jump-game one: always extend the covered prefix as far as any clip starting inside it can.

## Approach

Compress the clips first: for each start `a`, keep only the farthest end `last[a] = max(last[a], b)`, ignoring clips with `a >= time` since they can never help. Then sweep positions from 0 to `time - 1`:

- `mx` is the farthest end reachable by any clip starting at or before the current position.
- `pre` is the end of the coverage chosen so far.
- At position `i`, absorb `last[i]` into `mx`. If `mx <= i`, there is a gap and covering is impossible: return -1. If `i == pre`, the current choice is exhausted, so take the best clip: increment the count and set `pre = mx`.

```text
last = [0] * time
for (a, b) in clips:
    if a < time:
        last[a] = max(last[a], b)

ans = 0
mx = 0
pre = 0

for i in 0 .. time-1:
    mx = max(mx, last[i])
    if mx <= i:
        return -1
    if pre == i:
        ans += 1
        pre = mx

return ans
```

Invariant: before position `i`, `pre` is the right end of a prefix `[0, pre)` covered by `ans` chosen clips, and `mx` is the farthest end of any clip starting at or before `i`. If `mx <= i`, no clip covers point `i` - clips starting earlier end at or before it, and clips starting later begin after it - so covering is impossible. When `i == pre`, every chosen clip ends at or before `pre`, so `ans` clips cover nothing beyond it and one more clip is necessary. Taking the farthest-reaching clip maximizes the new prefix, and the standard exchange argument - replacing the first clip of any optimal continuation with this one never shortens coverage - shows this step is optimal. Repeating gives the minimum count.

## Complexity

- **Time:** `O(clips + time)` - one pass over the clips and one over the timeline.
- **Space:** `O(time)` for the `last` array.

## Edge cases

- One clip `[0, time]`: returns 1.
- The chain of clips ends before `time`: returns -1.
- A gap in the middle: `mx <= i` triggers and returns -1.
- Clips starting at or after `time`: ignored.
- `time = 1`: a single sweep step.
- Several clips with the same start: only the farthest end matters.
