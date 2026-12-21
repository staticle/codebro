We have $n = 2^x$ teams ranked $1$ (strongest) to $n$ (weakest), and every round pairs the strongest remaining team with the weakest remaining one. The task is to return the final bracket as a nested string such as `((1,4),(2,3))` for $n = 4$. Since $n$ is a power of two, the bracket is a complete binary tree with $n$ leaves, and the only real difficulty is getting the pairing order right in every round. The naive trap is to simulate winners or to build the bracket from the final match backwards; neither is needed, because the shape of the bracket depends only on the ranks, not on who wins.

## Approach

Keep an array of strings `s` holding the teams still alive, in rank order. Initially `s[i]` is `str(i + 1)`. In each round, the strongest survivor is `s[0]` and the weakest is `s[n - 1]`, so pair them and store the result back at index 0; then pair `s[1]` with `s[n - 2]`, and so on up to `n / 2` pairs. Writing into `s[i]` is safe because the source `s[n - 1 - i]` lives in the second half of the array, which is never a destination in this round. Halve `n` and repeat until one expression remains.

```text
s = ["1", "2", ..., str(n)]
while n > 1:
    for i in 0 .. n/2 - 1:
        s[i] = "(" + s[i] + "," + s[n - 1 - i] + ")"
    n = n / 2
return s[0]
```

The invariant is that at the start of every round, `s[0..n)` are match descriptions ordered by the rank of the strongest team inside each match, and `s[i]` contains team `i + 1`. This holds initially. In a round, match `i` (strongest team `i + 1`) is paired with match `n - 1 - i` (strongest team `n - i`), which is exactly the strong-versus-weak rule, and the combined expression's strongest team is still `i + 1`, so the invariant is preserved for the next round. After `log n` rounds the single remaining entry describes every match, so `s[0]` is the required bracket.

Note that the order matters: for $n = 8$ the second round pairs `(1,8)` with `(4,5)` and `(2,7)` with `(3,6)`, matching the expected `(((1,8),(4,5)),((2,7),(3,6)))`.

## Complexity

- **Time:** `O(n)` - the total length of all strings built across rounds is proportional to the final bracket size, which is `O(n)`.
- **Space:** `O(n)` - the array and the final string hold `O(n)` characters.

## Edge cases

- `n = 2`: the loop runs once and returns `(1,2)`.
- `n` is always a power of two, so `n / 2` is exact and no team is left unpaired.
- The numbers are built as strings; no arithmetic on team labels is needed.
- Deep nesting is fine because the bracket is assembled bottom-up, not recursively.
