The operation replaces the leftmost adjacent pair of equal elements with their sum, and repeats until no adjacent pair is equal. Naively simulating means rescanning the whole array after every merge, and with `n` up to $10^5$ and merges that cascade across the entire array, that is $O(n^2)$ in the worst case. The reference solution replaces the scan with a stack that resolves each merge the moment it becomes possible.

## Approach

Push elements one at a time onto a stack. After each push, while the top two entries are equal, pop both and push their sum; the new sum can equal the value below it, so the inner check is a loop, not an `if`. The stack always holds the fully merged form of the prefix consumed so far: a new element `x` can only create a fresh equal-adjacency with the current top, because everything below the top was already merged and clean. If `x` differs from the top, no pair exists; if equal, the cascade resolves the collision before the next element arrives.

```text
stk = empty stack
for x in nums:
    stk.push(x)
    while len(stk) >= 2 and stk.top == stk.second:
        a = stk.pop(); b = stk.pop()
        stk.push(a + b)
return stk contents, bottom to top
```

The leftmost rule does not change the outcome: a merge only replaces a pair with their sum, so the process is confluent and the final array is the unique merged form, which the stack computes. Example `[2,2,4]` shows the cascade: $2+2=4$ collides with the following 4 and produces `[8]`.

The invariant is that after each iteration the stack contains no adjacent equal pair and equals the final merged array of the prefix processed so far. The base case (one element) is trivial, and each push resolves every adjacency the new element can create before the next element arrives, so the invariant is preserved inductively and the returned stack is the answer.

## Complexity

- **Time:** $O(n)$ amortized - each element is pushed once and popped once per merge.
- **Space:** $O(n)$ for the stack.

## Edge cases

- A single element is returned unchanged.
- An input with no equal adjacents passes through untouched.
- Merged values can reach the total sum, up to $10^{10}$, so use 64-bit accumulators in Java, C++ and Go.
- Elements are positive, so a merged value is strictly larger than either part; no zero or negative degeneracies arise.
