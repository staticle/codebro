A linked list of up to 5000 nodes with values up to 1000: between every two adjacent nodes insert a node holding their GCD, and return the head. The list is singly linked, so the work is pointer surgery. The naive traps are rebuilding the list into an array and back, and - more insidiously - advancing to the inserted node after linking it: its neighbour is the node just processed, so the same GCD gets inserted again and again.

## Approach

The reference (Java) walks with two pointers:

```text
for (pre = head, cur = head.next; cur != null; cur = cur.next):
    x = gcd(pre.val, cur.val)
    pre.next = new ListNode(x, cur)
    pre = cur
return head
```

At each step `pre` is the last original node processed and `cur` the next original node. The new node is linked between them, then `pre = cur`. The loop's `cur = cur.next` moves to the next original node - the inserted node is skipped because it sits before `cur`, not after it. The GCD is the Euclidean algorithm: `gcd(a, b)` is `a` when `b == 0`, otherwise `gcd(b, a % b)`.

The pointer update order matters: create the node pointing at `cur`, then point `pre.next` at it. No dummy head is needed because the head itself never changes.

## Correctness

At the top of each iteration, every adjacency among the nodes from `head` up to `pre` already has its GCD inserted, `pre` is the last original node in that processed prefix, and `cur` is the next original node with the suffix from `cur` untouched. Linking `x` before `cur` preserves the suffix, `pre = cur` advances the boundary, and `cur = cur.next` makes progress because the inserted node is never visited. When `cur` becomes `null`, the tail has no successor and every original adjacency has been handled.

## Complexity

- **Time:** `O(n log V)` - one Euclidean GCD per adjacent pair, each `O(log V)` for `V <= 1000`.
- **Space:** `O(n)` new nodes as output, `O(1)` auxiliary pointers; the GCD recursion is `O(log V)` deep.

## Edge cases

- Single node - `head.next` is `null`, the loop never runs, the list is unchanged.
- Two nodes - exactly one GCD node is inserted.
- Equal neighbours - the GCD is that value.
- Coprime neighbours - 1 is inserted.
- Runs of 1s - `gcd(1, 1) = 1`, still one node per pair.
- The head is returned unchanged - no dummy node required.
- Values are at least 1, so the GCD is well-defined; the `b == 0` base also handles 0 defensively.
