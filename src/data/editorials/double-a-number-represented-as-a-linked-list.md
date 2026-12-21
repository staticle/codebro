A non-empty linked list stores the decimal digits of a non-negative integer, most significant first. Return the list for twice the number. With up to $10^4$ nodes, the trap is converting to a machine integer (overflow in many languages) or recursing to the tail (stack depth); the intended work is grade-school multiplication on the list.

## Approach

Reverse the list so the least significant digit comes first, multiply digit by digit with a carry, build the result, and reverse it back. The reference does exactly this with an in-place reversal helper.

```text
head = reverse(head)
dummy = new node
cur = dummy
carry = 0
while head:
    x = head.val * 2 + carry
    carry = x / 10
    cur.next = new node(x % 10)
    cur = cur.next
    head = head.next
if carry > 0:
    cur.next = new node(carry)
return reverse(dummy.next)
```

After reversing, the walk processes digits in increasing significance, exactly like multiplying by hand. The invariant: after $t$ nodes, the emitted prefix equals the first $t$ digits of $2N$ and `carry` is the carry into digit $t$. One digit doubled plus a carry is at most $19$, so the carry is $0$ or $1$; the final carry, if any, becomes a new most significant digit. Reversing the built list restores most-significant-first order, so the result represents $2N$. Reversing instead of recursing keeps the work iterative, which matters for $10^4$ nodes.

## Complexity

- **Time:** $O(n)$ - two reversals and one multiplication pass.
- **Space:** $O(n)$ for the new list (the reversals themselves are in place).

## Edge cases

- `[0]` -> `[0]`.
- `[5]` -> `[1,0]`.
- `[9]` -> `[1,8]`.
- `[9,9,9]` -> `[1,9,9,8]`, the carry grows the list.
- `[1,8,9]` -> `[3,7,8]`.
- A long run of `9`s propagates the carry through every node.
- Leading zeros are excluded by the constraints, so the final carry is the only new digit.
- Long inputs: keep the pass iterative to avoid recursion limits.
