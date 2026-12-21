Given a string of `I` and `D` of length `n`, construct a permutation of `0..n` where position `i` rises when `s[i]` is `I` and falls when it is `D`. Any valid permutation is accepted. With `n` up to `10^5`, the naive trap is backtracking over permutations, or building something arbitrary and then repairing violations - both are exponential or fiddly. The reference fills the answer left to right with two pointers, one at each end of the unused range.

## The key observation

The unused numbers are always a contiguous interval `[low, high]`. If the next character is `I`, placing `low` is safe: every number that can appear later is larger, so the required rise is guaranteed no matter what comes next. If it is `D`, placing `high` is safe for the mirror reason. The final leftover value is placed at the end, where no inequality remains to satisfy.

## Approach

- Set `low = 0` and `high = n`, and an empty answer list.
- For each character of `s`:
  - On `I`, append `low` and increment it.
  - On `D`, append `high` and decrement it.
- After the loop `low == high`; append that final value and return the list.

```text
low, high = 0, len(s)
ans = []
for c in s:
    if c == 'I':
        ans.append(low); low += 1
    else:
        ans.append(high); high -= 1
ans.append(low)
return ans
```

Each iteration uses one value from the interval and shrinks it, so the result is automatically a permutation of `0..n` - no value is repeated and all are used. For correctness of the constraints, consider an `I` at position `i`: `ans[i] = low` at that moment, and every later value comes from a range whose minimum is already `low + 1`, so `ans[i] < ans[i+1]`. For a `D`, `ans[i] = high` and every later value is at most `high - 1`, so `ans[i] > ans[i+1]`. Both inequalities hold regardless of later choices, so the greedy never needs to look ahead or backtrack.

For `s = "IDID"`: `I` takes `0`, `D` takes `4`, `I` takes `1`, `D` takes `3`, and the leftover `2` is appended, giving `[0,4,1,3,2]`.

## Complexity

- **Time:** `O(n)` - one pass over the string, constant work per character.
- **Space:** `O(n)` for the returned permutation (the auxiliary state is `O(1)`).

## Edge cases

- All `I`, e.g. `"III"`: yields `[0,1,2,3]`, the only increasing permutation.
- All `D`, e.g. `"DD"`: yields `[2,1,0]`, the only decreasing one.
- A single character: two elements, one inequality, always satisfiable.
- Maximum length `10^5`: linear time and memory, no recursion.
- Values are exactly `0..n` by construction, so no deduplication step is needed.
