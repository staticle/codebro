Given a string of letters and digits, each letter may independently be lowercase or uppercase while digits stay as they are, and we must list every resulting string. With at most 12 characters there are at most $2^{12} = 4096$ outputs, so enumeration is fine; the interesting part is enumerating each combination exactly once without quadratic string copying. A naive trap is to build strings by repeated concatenation and toggle by rebuilding, or to worry about duplicates when the input already contains uppercase letters - there are none, because each position has an independent binary choice.

## Approach

Use a DFS over the position index on a mutable character array. At position `i`:

- If `i` is past the end, record a copy of the current array.
- Otherwise recurse to `i + 1` keeping the character unchanged.
- If the character is a letter, flip its case (XOR with 32 works for ASCII letters in both directions) and recurse to `i + 1` again.

```text
t = mutable copy of s
out = []

dfs(i):
    if i == length(t):
        out.append(copy of t)
        return
    dfs(i + 1)
    if t[i] is a letter:
        t[i] = flip case of t[i]
        dfs(i + 1)

dfs(0)
return out
```

The character is not restored after the second recursion, which is fine: every call to `dfs(i)` explores both values of `t[i]` (unchanged and flipped), regardless of which value it starts with, and its caller never depends on `t[i]` afterwards. By induction on `i`, `dfs(i)` appends exactly one string per assignment of cases to the suffix `i..n-1`, with the prefix fixed as it was on entry. Digits have a single assignment, letters have two, and the two branches are distinct, so no output is produced twice and none is missing.

## Complexity

- **Time:** $O(n \cdot 2^L)$, where `L` is the number of letters: the recursion has $2^L$ leaves and each leaf copies `n` characters; internal nodes do constant work.
- **Space:** $O(n)$ auxiliary for the buffer and the recursion, plus $O(n \cdot 2^L)$ for the output itself.

## Edge cases

- No letters (all digits): exactly one string, the input itself.
- All letters: $2^n$ strings.
- Uppercase letters in the input: flipping with XOR 32 handles both directions.
- Lowercase, uppercase and digits mixed: digits are skipped by the letter test.
