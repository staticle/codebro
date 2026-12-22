Given two arrays `pushed` and `popped` of equal length containing the same distinct values (`pushed` is a permutation of `popped`), decide whether `popped` is a possible pop order when the values are pushed onto a stack in the order `pushed`, with pushes and pops interleaved arbitrarily. Lengths go up to 1000. The naive trap is to check only pairwise order relations or to try to match `popped` greedily from the front of `pushed`; a value can be popped only once everything above it in the stack is gone, and that depends on the whole history.

## The key observation

The process is deterministic if we always pop when we can: after pushing the next value, the top of the stack either equals the next value needed by `popped` or it does not. If it does, popping is forced - delaying cannot help, because any further push would bury that value under a new one. If it does not, the only possible action is to push more. So simulating this forced strategy decides the question with no search.

## Approach

Keep the stack and an index `j` into `popped`. For each `v` in `pushed`: push `v`; then while the stack is non-empty and its top equals `popped[j]`, pop and increment `j`. At the end, `popped` is valid exactly when `j` reached the end of `popped` (equivalently `len(pushed)`), which means every requested pop was performed in order.

```text
stk = []
j = 0
for v in pushed:
    stk.push(v)
    while stk is not empty and stk.top() == popped[j]:
        stk.pop()
        j += 1
return j == len(pushed)
```

Correctness: the invariant is that the pops performed so far are exactly a prefix of `popped`, in order, and the remaining stack elements were pushed in `pushed` order. Whenever the top matches `popped[j]`, any valid schedule must pop it before pushing anything else, since later pushes would cover it and it could never be popped earlier than the elements above it - so the forced pop is safe and every valid schedule agrees with the simulation on it. If the simulation matches all of `popped`, the recorded interleaving is itself a witness. If it stops with `j < n`, the next needed value sits below some element that was pushed earlier and never popped, so no schedule could have produced `popped` - every schedule would face the same stack contents and the same forced moves.

## Complexity

- **Time:** $O(n)$ - each element is pushed once and popped at most once.
- **Space:** $O(n)$ for the stack.

## Edge cases

- Both arrays empty: returns `true`.
- One element: returns `true`.
- `popped` equal to `pushed`: push and pop each immediately, returns `true`.
- `popped` equal to the reverse of `pushed`: push everything, then pop, returns `true`.
- `pushed = [1,2,3,4,5]`, `popped = [4,3,5,1,2]`: returns `false` - 1 cannot pop before 2.
- Values are distinct, so equality checks identify a unique element.
