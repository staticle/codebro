The robot can only append the next character of `s` to the stack `t`, or pop the stack's top onto the paper. We want the lexicographically smallest paper string. Sorting `s` is not achievable in general because the stack reverses the order of whatever is pushed, and popping greedily whenever the top is small can still be wrong if an even smaller character is waiting in `s`. With `s` up to `10^5`, the decision at each step must be `O(1)`.

## The key observation

Let `mi` be the smallest character still unread in `s`. If the stack top is `<= mi`, print it immediately: every character that could possibly be printed before it is either still in `s` (so `>= mi`) or would have to be pushed later from `s` (also `>= mi`), hence nothing smaller can come first. If the top is greater than `mi`, keep pushing from `s` until the smaller character arrives. Because `mi` only moves forward as characters are consumed, a single pointer over the alphabet maintains it.

## Approach

- Count all characters of `s`, and keep `mi = 'a'` and an empty stack.
- For each character `c` of `s`: decrement its count, advance `mi` while its count is zero, and push `c`.
- Then pop and append while the stack top is `<= mi`.
- Return the appended string.

```text
cnt = frequency of each character in s
mi = 'a'
stack = []
ans = []
for c in s:
    cnt[c] -= 1
    while mi < 'z' and cnt[mi] == 0:
        mi = mi + 1
    stack.push(c)
    while stack not empty and stack.top <= mi:
        ans.push(stack.pop())
return ans joined
```

The greedy pop is safe by an exchange argument: when `stack.top <= mi`, every character that could be printed before it in any completion is at least `mi`, because all unread characters are `>= mi` and any stack character printed earlier must be pushed from `s` first. So printing the top now is never lexicographically worse than any alternative, and the choice is forced in some optimal solution. The remaining state is unchanged in content, so repeating this decision yields the global minimum. Each character is pushed and popped exactly once.

## Complexity

- **Time:** `O(n)` - `mi` advances at most 25 times across the whole scan.
- **Space:** `O(n)` for the stack and output.

## Edge cases

- Already sorted, e.g. `"abc"`: each character is popped immediately, output `"abc"`.
- Reverse sorted, e.g. `"cba"`: everything is pushed, then popped as `"abc"`.
- All identical, e.g. `"aaa"`: pops happen every step, output `"aaa"`.
- Single character: pushed and popped, returned as is.
- Characters equal to `mi`: the `<=` comparison prints them immediately.
- A long block of larger characters followed by a small one: the block waits on the stack while the small character is pushed and printed first.
