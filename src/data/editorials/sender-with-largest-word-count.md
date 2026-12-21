`messages` and `senders` align by index; a sender's word count is the total words across all their messages, and a message's word count is its number of spaces plus one. Return the sender with the largest total, breaking ties by the lexicographically largest name. The input sizes are modest, so the work is bookkeeping. Traps: splitting on spaces and mishandling empty pieces, overwriting instead of accumulating when one sender sends several messages, and a tie-break with the wrong comparison - the reference uses case-sensitive ordering, where uppercase letters sort before lowercase ones, so `"alice"` beats `"Alice"`.

## Approach

1. Accumulate word counts in a map from sender to total: for each `i`, add `messages[i].count(" ") + 1` to `cnt[senders[i]]`.
2. Start with `ans = senders[0]`.
3. For every `(name, total)` in the map, replace `ans` with `name` if `total > cnt[ans]`, or if `total == cnt[ans]` and `name > ans` lexicographically.
4. Return `ans`.

Counting spaces plus one is exact because messages have no leading or trailing spaces and words are separated by exactly one space. The Java version counts spaces with a character loop and merges into a `HashMap`; its comparison `ans.compareTo(k) < 0` is the same lexicographic test.

```text
cnt = {}
for i in 0 .. n-1:
    cnt[senders[i]] += messages[i].count(' ') + 1
ans = senders[0]
for name, total in cnt:
    if cnt[ans] < total or (cnt[ans] == total and ans < name):
        ans = name
return ans
```

Correctness: `cnt[name]` is exactly the total number of words sent by `name`, by induction over the messages. The scan maintains that `ans` is maximal under the order "larger count first, then larger name": a candidate replaces it only when strictly better in count, or tied in count and larger in name, so no sender can beat the final `ans` - and the tie-break matches the required lexicographic rule.

## Complexity

- **Time:** `O(L)`, where `L` is the total length of all messages - each character is visited while counting.
- **Space:** `O(u)` for the map, where `u` is the number of distinct senders.

## Edge cases

- Repeated senders: totals accumulate rather than overwrite.
- Tie on words: the largest name wins, e.g. `"Charlie"` over `"Bob"`.
- Case matters: `"Alice"` and `"alice"` are different senders, and `"alice" > "Alice"`.
- A one-word message: zero spaces, contributing 1.
- All senders distinct with equal counts: the scan picks the lexicographic maximum.
