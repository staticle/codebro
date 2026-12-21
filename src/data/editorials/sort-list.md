Sort a singly linked list in ascending order and return its head. Arrays are usually sorted with quicksort, but a linked list has no random access, and quicksort's partitioning is awkward with one-way links. Merge sort is the natural fit: finding the middle is a linear scan, splitting is pointer surgery, and merging two sorted lists is linear and needs no extra storage. The naive alternatives - copying into an array, or insertion sort - cost $O(n)$ extra space or $O(n^2)$ time.

## Approach

Top-down merge sort on the list:

1. Base case: a null list or a single node is already sorted.
2. Find the middle with slow/fast pointers: `slow = head`, `fast = head.next`; while `fast` and `fast.next` exist, advance `slow` by one and `fast` by two. Starting `fast` one node ahead leaves `slow` at the last node of the first half when the length is even.
3. Split: `l2 = slow.next`, then `slow.next = null`.
4. Recursively sort both halves.
5. Merge with a sentinel and a tail pointer: repeatedly append the smaller front value, then attach the leftover half.

```text
sort(head):
    if head is null or head.next is null: return head

    slow = head, fast = head.next
    while fast is not null and fast.next is not null:
        slow = slow.next
        fast = fast.next.next

    l2 = slow.next
    slow.next = null

    l1 = sort(head)
    l2 = sort(l2)

    dummy = node()
    tail = dummy
    while l1 is not null and l2 is not null:
        if l1.val <= l2.val: tail.next = l1; l1 = l1.next
        else:               tail.next = l2; l2 = l2.next
        tail = tail.next
    tail.next = l1 if l1 is not null else l2
    return dummy.next
```

For $n \ge 2$ the split yields two non-empty halves (the slow pointer never reaches the end), so the recursion terminates. By induction the halves come back sorted. The merge loop always appends the smallest remaining front, so its output is sorted, and appending the leftover half at the end keeps it sorted because that half is already sorted and every remaining value is at least the last appended one. The result is a sorted permutation of the original nodes - no values are copied, only relinked.

## Complexity

- **Time:** $O(n \log n)$ - each level of recursion does linear work (middle search plus merge) across all sublists, and there are $O(\log n)$ levels.
- **Space:** $O(\log n)$ for the recursion stack; nodes are reused, so no $O(n)$ buffer. The follow-up asks for $O(1)$ memory, which requires a bottom-up merge sort that merges fixed-width runs iteratively - the reference is the recursive top-down version, so it meets the time bound but not the follow-up's space bound.

## Edge cases

- Empty list: returns null immediately.
- One node: returns it unchanged.
- Two nodes: the split gives one node each, and the merge orders them.
- Already sorted or fully reversed: same complexity, just different merge paths.
- Duplicates: `<=` takes from the left half first, so equal values keep their relative order.
- Negative values: ordinary numeric comparison.
- Large lists ($5 \cdot 10^4$ nodes): recursion depth is about 16, well within limits.
