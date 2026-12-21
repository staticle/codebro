You are given a string `s` of lowercase letters and the special characters `*`, `#`, and `%`, and must build `result` by applying them left to right: letters append, `*` pops the last character if any, `#` appends a copy of the current result to itself, and `%` reverses it. Since `s.length <= 20`, the worst-case result is at most `2^20` characters, roughly a million - small enough to materialize directly. The trap is reaching for lazy length tracking (the technique its harder sibling needs) when a plain dynamic list does the job, or forgetting the guards: `*` on an empty result and `#` on an empty result are both no-ops, not errors.

## The key observation

Every operation is an ordinary list operation on the buffer: `append` for letters, `pop` for `*`, `extend(result)` for `#`, `reverse` for `%`. Doubling is the only potentially expensive step, and even it is bounded by the `2^20` ceiling, so simulating the string verbatim is already optimal at this scale.

## Approach

- Keep a list `result`.
- For each character `c` of `s` in order:
  - If `c` is a lowercase letter, append it.
  - If `c` is `*` and `result` is non-empty, pop the last character.
  - If `c` is `#`, extend the list with a copy of itself.
  - If `c` is `%`, reverse the list in place.
- Return the joined characters.

```text
result = []
for c in s:
    if c is a lowercase letter:
        result.append(c)
    else if c == "*" and result nonempty:
        result.pop()
    else if c == "#":
        result = result + copy(result)
    else if c == "%":
        reverse(result)
return join(result)
```

The invariant is that after consuming the first `i` characters of `s`, the list holds exactly the `result` that the rules define for that prefix. Each step above implements its rule literally, so by induction the buffer is the true state at every point, and the final join is the answer. The guards preserve the invariant when the state is empty: popping or reversing an empty list changes nothing, matching the "if it exists" wording.

## Complexity

- **Time:** `O(L * 2^L)` in the worst case where `L = s.length`, since each of the at most `L` operations may touch a result of up to `2^L` characters (doubling and reversal are linear); for `L = 20` this is a few million cheap operations.
- **Space:** `O(2^L)` for the buffer itself, at most about a million characters.

## Edge cases

- `"z*#"`: the letter is popped before the doubling, so the result is the empty string.
- `*` or `#` or `%` as the very first character: all operate on an empty result and change nothing.
- Consecutive `*` beyond the available characters: the guard makes extra pops no-ops.
- `#` on an empty result: doubling empty yields empty.
- A string of only special characters: the answer is `""`.
- Alternating `%` and letters: reversal order matters, so track the buffer exactly rather than reasoning about final positions.