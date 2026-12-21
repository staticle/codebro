We may delete any palindromic subarray in one move; after a deletion the left and right parts join, so later moves can pair elements that were originally far apart. The goal is the fewest moves to empty the array. With $n \le 100$, trying move sequences is exponential and greedy "remove the longest palindrome" is wrong, but the process has optimal substructure over intervals: whatever happens, each move clears a block that lies inside some interval, and the final move splits the interval into independent gaps. That points to interval dynamic programming.

## Approach

Let `f[i][j]` be the minimum moves to clear `arr[i..j]`.

- `f[i][i] = 1`.
- For a pair, `f[i][i+1]` is 1 if the values are equal (the pair is a palindrome) and 2 otherwise.
- For longer intervals, start with `t = f[i+1][j-1]` when `arr[i] == arr[j]`, and with infinity otherwise. Then try every split `k`: `t = min(t, f[i][k] + f[k+1][j])`. Set `f[i][j] = t`.

The equality candidate needs no `+ 1`: clear the inside in `f[i+1][j-1]` moves, and extend its last move - which removes the remaining inside elements, forming a palindrome - to include the equal endpoints, which keeps it a palindrome. Fill intervals by increasing length (the loops go `i` downward and `j` upward), so every dependency is ready.

```text
n = len(arr)
f = n x n table
for i in 0..n-1: f[i][i] = 1
for i from n-2 down to 0:
    for j from i+1 to n-1:
        if j == i+1:
            f[i][j] = 1 if arr[i] == arr[j] else 2
        else:
            t = f[i+1][j-1] if arr[i] == arr[j] else infinity
            for k in i..j-1:
                t = min(t, f[i][k] + f[k+1][j])
            f[i][j] = t
return f[0][n-1]
```

Both transitions build legal sequences, so `f[i][j]` is never below the true optimum. For the other direction, take the last move of an optimal sequence for `[i..j]`. It removes some surviving indices; every earlier move lies entirely inside one gap between them, because a move cannot jump over an element that is still present. The cost is one plus the optimal costs of those gaps. If the last move contains both endpoints, the equality transition charges at most the gaps' cost. Otherwise a gap boundary gives a split `k` such that `[i..k]` and `[k+1..j]` are each cleared at no more than the corresponding part of the sequence. Hence some transition matches the optimum, and `f` is exact.

## Complexity

- **Time:** $O(n^3)$ - $O(n^2)$ intervals, each trying $O(n)$ splits.
- **Space:** $O(n^2)$ for the table.

## Edge cases

- $n = 1$: the answer is 1.
- All values equal: the whole array is one palindrome, answer 1.
- `[1, 2]`: two moves.
- Equal adjacent values: they are removed together, so `f` is 1.
- `[1,3,4,1,5]`: remove `[4]`, then `[1,3,1]`, then `[5]` - three moves.
- Values only range 1..20, which matters only because equality is what the DP compares.
