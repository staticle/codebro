Given an array of strings and an integer `k`, return the `k`-th string that occurs exactly once, counting them in the order they appear in the array, or `""` when there are fewer than `k`. With at most 1000 short strings this is easy to get right and easy to get subtly wrong: "distinct" here means frequency exactly one, not merely seen before, so a set that silently drops the second occurrence of a repeated string is the classic mistake - `["a", "b", "a"]` has one distinct string (`"b"`), not two. Sorting or de-duplicating also destroys the order that defines which distinct string is `k`-th.

## Approach

- Count how many times each string occurs with a hash map or counter.
- Scan the original array from left to right.
- For each string whose count is exactly one, decrement `k`; when `k` reaches zero, return that string.
- If the scan ends first, return `""`.

```text
cnt = frequency map of arr
for s in arr:
    if cnt[s] == 1:
        k -= 1
        if k == 0: return s
return ""
```

The scan visits the array in exactly the order the problem defines, so the strings that decrement `k` are precisely the distinct ones in order. The `j`-th decrement happens at the `j`-th distinct string, so when `k` hits zero the returned string is the original `k`-th one. If fewer than `k` distinct strings exist, `k` never reaches zero and the empty string is returned. Counting frequencies first makes each membership test `O(1)`, so the whole check is a single linear pass.

## Complexity

- **Time:** `O(n)` - one pass to count, one pass to scan, with `O(1)` average work per string.
- **Space:** `O(n)` for the frequency map.

## Edge cases

- `k = 1`: the first string with frequency one is returned.
- All strings distinct: the answer is simply `arr[k-1]`.
- All strings repeated: the map has no count of one and `""` is returned.
- `["a", "b", "a"]` with `k = 2`: only `"b"` is distinct, so the answer is `""`.
- A repeated string after a distinct one does not shift the order - only first occurrences with count one are visited.
- `k` can equal `arr.length`; then a distinct string must be the last element for the answer to exist.
