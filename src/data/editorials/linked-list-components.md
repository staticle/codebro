Given a linked list of unique values and a subset `nums`, count the connected components of `nums` in the list: maximal runs of consecutive list nodes whose values all belong to `nums`. The list has at most 10^4 nodes. The naive trap is to sort `nums` or to count values that are adjacent by magnitude - adjacency here is by position in the linked list, not by value order. Another trap is counting every member of `nums` as its own component, or building a graph and running union-find when a single walk suffices.

## The key observation

A component is exactly a maximal run of members. So the answer is the number of times the walk enters a run: after a non-member (or the head), the first member starts a component, and all following members belong to it until a non-member appears.

## Approach

The reference solution puts `nums` into a hash set and then sweeps the list in two inner loops.

1. Build a set from `nums` for `O(1)` membership.
2. Walk `head`:
3. Skip nodes whose values are not in the set.
4. If a node remains, increment the answer - it begins a run - and skip all consecutive nodes whose values are in the set.
5. Repeat until the list ends, and return the count.

```text
in_nums = set(nums)
ans = 0
node = head
while node is not null:
    while node is not null and node.val not in in_nums:
        node = node.next
    if node is not null:
        ans += 1
    while node is not null and node.val in in_nums:
        node = node.next
return ans
```

## Correctness

Each outer iteration begins by skipping non-members, so if a node is reached it is the first member after a non-member or the head - the start of a maximal run - and it is counted exactly once. The second inner loop then consumes the entire run, stopping only at a non-member or the end, so no later iteration can count this run again. Runs are disjoint and every member belongs to exactly one, so `ans` equals the number of maximal member runs, which is the definition of connected components. Membership is by value, and values in the list are unique, so the set lookup identifies exactly the nodes in `nums`.

## Complexity

- **Time:** `O(n + m)` - the list is traversed once (each node skipped in exactly one of the two inner loops), and building the set costs `O(m)`, where `n` is the list length and `m = nums.length`.
- **Space:** `O(m)` for the hash set; no extra structures.

## Edge cases

- `nums` contains every list value: one run, answer `1`.
- `nums` has a single value: answer `1`.
- No two members adjacent: answer `m`.
- Alternating members and non-members: every member is its own component.
- Single-node list: answer `1` if the value is in `nums`.
- A run at the very end of the list: the `node is not null` guard after the skip loop counts it.
- `nums` order is irrelevant - only membership matters.
