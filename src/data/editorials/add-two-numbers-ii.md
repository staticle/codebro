Two non-empty linked lists store the digits of two non-negative integers, most significant digit first, one digit per node. We return their sum as a list in the same order. The naive trap is to convert each list to an integer and add: with up to 100 nodes the values blow past every fixed-width integer type. Another trap is forgetting the carry that survives the most significant digit (`5 + 5 = 10`). The follow-up asks for a solution without reversing the input lists, so the reference keeps the digits in stacks instead.

## Approach

Push every digit of `l1` onto one stack and every digit of `l2` onto another. A stack pops least significant digit first, which is exactly the order grade-school addition needs, while the lists themselves stay untouched.

Then repeatedly:

- Start the sum with the current carry.
- Pop one digit from each non-empty stack and add it.
- Prepend a new node holding `sum % 10` to the result (the C++ reference links it as `dummy->next = new ListNode(s % 10, dummy->next)`).
- Set `carry = sum / 10`.

Continue while either stack is non-empty or the carry is non-zero. Prepending is what restores most-significant-first order without reversing anything.

```text
s1 = stack of digits of l1
s2 = stack of digits of l2
dummy = new node
carry = 0
while s1 not empty or s2 not empty or carry:
    total = carry
    if s1 not empty: total += s1.pop()
    if s2 not empty: total += s2.pop()
    node = new ListNode(total % 10)
    node.next = dummy.next
    dummy.next = node
    carry = total / 10
return dummy.next
```

Invariant: after processing `t` digit positions, the nodes already linked represent the low `t` digits of the sum in correct order, and `carry` is the amount carried into position `t + 1`. Each iteration adds the two digits at position `t` plus that carry, stores the resulting digit, and propagates the new carry - exactly the definition of positional addition. When both stacks are empty and the carry is zero, all positions are covered; if the carry is still one, it becomes the new leading digit, so no information is lost. Since the inputs have no leading zeros, the output has none either, except for the single-node result of `0 + 0`.

## Complexity

- **Time:** `O(m + n)` - every node of both lists is pushed and popped once.
- **Space:** `O(m + n)` - the two stacks, plus the returned list.

## Edge cases

- `[0] + [0]`: one iteration writes `0`, returns `[0]`.
- Different lengths (`7243 + 564`): the shorter stack simply empties earlier, and the remaining digits still pass through the carry logic; returns `[7,8,0,7]`.
- Carry at the top (`[5] + [5]`): the loop runs once more because `carry` is set, returning `[1,0]`.
- Long carry chains (`[9,9,9] + [1]`): each `9 + carry` produces `0` and carries again, returning `[1,0,0,0]`.
- Digits are single nodes, so there is no parsing and no overflow - the whole point of the stack approach.
