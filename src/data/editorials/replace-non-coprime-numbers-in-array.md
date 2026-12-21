Given an array, repeatedly pick any two adjacent numbers that are not coprime (their GCD exceeds 1), replace them with their LCM, and keep going until no such pair exists; return the final array. The array has up to 10^5 entries and the problem guarantees the final values are at most 10^8, and that the result is independent of the merge order. The naive trap is to rescan the whole array from the beginning after every merge: each merge is `O(1)` in count but the rescan makes the whole process quadratic, and a single left-to-right pass that merges each pair only once is wrong because a merge can make the result non-coprime with the element to its left, triggering a cascade.

## The key observation

Merging is a purely local, cascading rewrite - exactly the shape a stack handles. Maintain a stack that is always fully reduced: it contains no two adjacent non-coprime numbers. Push the next number, then keep merging the top two while their GCD is greater than 1.

## Approach

- For each `x` in `nums`, push it onto the stack.
- While the stack has at least two elements, look at the top two `a, b` (with `b` on top). If `gcd(a, b) == 1`, stop.
- Otherwise pop `b`, pop `a`, and push `a * b // gcd(a, b)`, the LCM.
- Return the stack.

After the push, the only potentially reducible pair in an already reduced stack is the one involving the new top element, so the loop checks everything that needs checking. After a merge, the new top may again be non-coprime with its new left neighbor, which is why the loop continues instead of merging once.

```text
stk = []
for x in nums:
    stk.push(x)
    while len(stk) > 1:
        a = stk[-2], b = stk[-1]
        g = gcd(a, b)
        if g == 1: break
        stk.pop()
        stk.pop()
        stk.push(a * b // g)
return stk
```

The invariant after every iteration is that the stack is a reduction of the processed prefix and has no adjacent non-coprime pair. Each merge shortens the stack, so the process terminates; at the end no legal merge remains, so the stack is a terminal array. Since the problem states every merge order leads to the same terminal array, this particular maximal reduction is that array. The merge also preserves the multiset of prime factors of the segment it replaces, which is why the normal form is unique.

## Complexity

- **Time:** `O(n log C)` - each value is pushed once and popped at most once, and each merge costs a GCD on values bounded by 10^8; `C` is the largest value.
- **Space:** `O(n)` for the stack.

## Edge cases

- All ones: no pair is non-coprime, the array is returned unchanged.
- A single element: the loop never runs.
- Coprime neighbors: nothing merges.
- A long cascade such as `[2, 4, 8, 16]`: merges propagate leftwards until one value remains.
- Duplicates like `[3, 3, 3]`: each merge keeps the value 3 and continues.
- Merged values can exceed the input bound, so use a wide enough integer type.
