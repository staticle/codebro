A singly linked list is sorted non-decreasing by the absolute values of its nodes. Rearrange it so it is sorted by the actual values, ideally in $O(n)$ time and $O(1)$ space. The naive traps are collecting the values into an array and sorting ($O(n \log n)$, extra space), or moving negative nodes without preserving the rest of the list (a lost `next` pointer truncates it). Because the list is already almost ordered, one pass suffices.

## The key observation

Since the input is ordered by absolute value, the negative nodes appear in *decreasing* actual value: for example -3 comes before -5 when $|3| < |5|$. Every negative value is smaller than every non-negative one, and the non-negative nodes are already in non-decreasing order. Prepending each negative node to the front as it is encountered reverses the negative subsequence into ascending order and places it before the non-negatives. So the whole job is: walk the list, unlink each negative node, and push it onto the head.

## Approach

Keep `prev` as the node before `curr` in the original chain. If `curr` is negative, save `nxt = curr.next`, splice it out with `prev.next = nxt`, point `curr.next` at the current head, and make it the new head. Then continue from `nxt` - `prev` stays put, since it now precedes `nxt`. For a non-negative `curr`, advance both pointers.

```text
prev = head
curr = head.next
while curr != null:
    if curr.val < 0:
        nxt = curr.next
        prev.next = nxt
        curr.next = head
        head = curr
        curr = nxt
    else:
        prev = curr
        curr = curr.next
return head
```

Invariant: at the top of the loop, the list starting at `head` consists of all negative nodes seen so far in ascending order, followed by the unprocessed remainder of the original list (with processed non-negative nodes in their original order), and `prev` is the node just before `curr`. A negative `curr` is the largest-magnitude negative seen so far, so it belongs at the front; prepending restores the invariant. A non-negative node is already in order relative to the remainder, so advancing is safe. At termination every node has been classified.

## Complexity

- **Time:** $O(n)$ - each iteration either advances `curr` or removes it from the middle, and every node is visited once.
- **Space:** $O(1)$ - four pointers, no new nodes.

## Edge cases

- No negative nodes: the list is unchanged.
- All negative: each is prepended, reversing the list into ascending order.
- Single node: the loop does not run.
- Zero: not negative, stays in place between negatives and positives.
- Duplicates: values equal, their relative order is irrelevant.
- `head` itself negative: it stays the head until a more negative node is found, which is then prepended.
- Empty list: not possible under the constraints (at least one node).
