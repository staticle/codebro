Scan the array for the integer that most often appears immediately after `key`. The array has at most 1000 entries and values at most 1000, so a single pass over adjacent pairs is enough. The naive traps are counting the overall frequency of each value instead of only occurrences right after `key`, or sorting the array first, which destroys adjacency.

## The key observation

Only pairs `(nums[i], nums[i+1])` with `nums[i] == key` matter. The target is the second element of such a pair, and the answer is the target appearing in the most such pairs. Because the tests guarantee a unique maximum, the winner never needs a tie-break rule.

## Approach

One pass from index 0 to `n-2`. When `nums[i] == key`, increment the count of `nums[i+1]` and, if that count exceeds the best so far, record both the count and the target. Counts only grow, so the recorded target always attains the current maximum. The C++ reference uses a fixed array of size 1001 because values are bounded; a hash map works for any values.

```text
cnt = [0] * 1001
best = 0
ans = 0
for i in 0..n-2:
    if nums[i] == key:
        t = nums[i + 1]
        cnt[t] += 1
        if cnt[t] > best:
            best = cnt[t]
            ans = t
return ans
```

Invariant: after processing pairs up to index $i$, `best` is the maximum count over targets seen so far and `ans` is a target attaining it. The update preserves this because only the count of `t` changed, and it is compared against the old maximum. At the end every pair has been processed, so `ans` has the global maximum count.

## Complexity

- **Time:** $O(n)$ - one pass over adjacent pairs.
- **Space:** $O(1)$ with the fixed 1001-slot array, or $O(u)$ for $u$ distinct targets with a hash map.

## Edge cases

- `key` appears once, followed by one value: that value wins with count 1.
- `[2,2,2,2,3]` with key 2: target 2 has count 3 and target 3 has count 1 - the key may follow itself.
- Consecutive occurrences of `key`: each position starts its own pair, so a run of them counts the next element repeatedly.
- `key` at the last index contributes no pair; the uniqueness guarantee rules out this being the only occurrence.
- Values outside the fixed array's range would break the array version; the constraints cap them at 1000.
