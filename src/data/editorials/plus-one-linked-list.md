A non-negative integer is stored as a linked list of decimal digits, most significant digit at the head, and you must add one and return the resulting list. There are at most 100 digits. The naive trap is converting the list to an integer, adding one, and converting back: 100 digits overflow every fixed-width type (and big integers are not available in every language), while reversing the list twice just to handle the carry is extra work. What matters is that adding one only ever touches a suffix.

## The key observation

Adding one turns the trailing run of 9s into 0s and increments the digit immediately before it. If every digit is 9, the number becomes a 1 followed by zeros - one digit longer. A dummy node with value 0 placed before the head represents that extra leading digit, so "the digit before the 9s" always exists: it is the dummy in the all-9s case.

## Approach

- Prepend a dummy node with value 0: `dummy.next = head`.
- Walk the list once, keeping `target` = the last node whose value is not 9, starting from the dummy.
- Increment `target.val`.
- Walk from `target.next` to the end, setting every value to 0.
- Return `dummy` if `dummy.val` became 1, otherwise `dummy.next`.

```text
dummy = Node(0, head)
target = dummy
for node in list starting at head:
    if node.val != 9: target = node
target.val += 1
for node in list starting at target.next:
    node.val = 0
return dummy if dummy.val == 1 else dummy.next
```

`target` is the rightmost digit before the trailing 9s, or the dummy when all digits are 9. Incrementing it and zeroing everything after is exactly the carry propagation of +1 in decimal - no other digit can change. If the dummy was incremented, the original number was all 9s and the result is 1 followed by `n` zeros, whose head is the dummy; otherwise the head is unchanged. No leading zero is introduced, because the dummy is only returned when it holds 1.

## Complexity

- **Time:** `O(n)` - one pass to find the target, one to zero the suffix; each node is touched a constant number of times.
- **Space:** `O(1)` extra - one dummy node and a few pointers, with the list modified in place.

## Edge cases

- `[0]`: no 9, so the target is the single node, giving `[1]`.
- `[9]`: the dummy is the target, giving `[1,0]`.
- `[9,9,9]`: gives `[1,0,0,0]` with the dummy as the new head.
- `[1,2,3]`: gives `[1,2,4]`.
- `[1,9,9]`: gives `[2,0,0]` - the carry stops at the 1.
- A long run of trailing 9s: only the last non-9 digit and the suffix change.
