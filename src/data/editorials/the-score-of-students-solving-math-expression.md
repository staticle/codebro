Grade a class's answers to an expression of single digits with `+` and `*`: 5 points for the correct value (with normal precedence), 2 points if the answer is reachable by evaluating the same expression with a wrong order of operations but correct arithmetic, and 0 otherwise. The correct answer is at most 1000. The naive trap is enumerating operation orders directly - the same value arises from many orders - so values must be deduplicated per subexpression.

## The key observation

Any way of applying the operators one at a time corresponds to a full binary parenthesization of the operand sequence. So the set of "wrong order" values is exactly the union over all splits `k` of applying the operator at `k` to a value of the left interval and a value of the right interval. That is an interval DP over sets: `f[i][j]` holds every value obtainable from operands `i..j`. Since every graded answer is at most 1000, values above 1000 can be dropped.

## Approach

- Compute the correct value `x` with a precedence pass: accumulate a running product in `pre`, flush it into `res` on each `+`.
- Let `m = (len(s) + 1) / 2` be the number of operands; `f[i][i] = {digit_i}`.
- For every interval `[i, j]` with `i` descending and `j >= i`, for every split `k`, combine each `l` in `f[i][k]` with each `r` in `f[k+1][j]` using the operator at position `k`, keeping sums and products at most 1000.
- Count the answers; a student whose answer equals `x` gets 5 (even if `x` is also reachable by a wrong order), otherwise 2 if the value is in `f[0][m-1]`.

```text
cal(s):
    res = 0; pre = s[0]
    for i = 1, 3, ... while i < len(s):
        cur = s[i+1]
        if s[i] == '*': pre *= cur
        else: res += pre; pre = cur
    return res + pre

x = cal(s)
m = (len(s) + 1) / 2
f[i][i] = { int(s[2*i]) }
for i = m-1 down to 0:
    for j = i+1 to m-1:
        for k = i to j-1:
            for l in f[i][k]:
                for r in f[k+1][j]:
                    v = l + r if s[2*k+1] == '+' else l * r
                    if v <= 1000: f[i][j].add(v)

count = frequency of each value in answers
ans = 5 * count[x]
for v in f[0][m-1] where v != x:
    ans += 2 * count[v]
return ans
```

By induction on the interval length, `f[i][j]` contains exactly the values of all parenthesizations of operands `i..j`: the last operator applied is at some split `k`, and both sides are independent parenthesizations, so every combination is generated and only real ones are. The precedence pass is the standard "multiply first" evaluation. Grading then follows the rules directly: an answer gets 5 exactly when it equals `x`, otherwise 2 exactly when it is in the full-expression set, and the frequency table makes duplicate answers count once each.

## Complexity

- **Time:** `O(m^3 * V^2)` worst case, where `m <= 16` operands and `V <= 1001` capped values per interval, plus `O(n + |answers|)` for grading.
- **Space:** `O(m^2 * V)` for the interval sets.

## Edge cases

- An answer equal to the correct value but also reachable by a wrong order scores 5, never both.
- Zeros: `6+0*1` has correct value 6, and `(6+0)*1` also gives 6 - still 5 points.
- Values above 1000 are discarded; no graded answer can exceed 1000.
- The correct value is guaranteed to be in `[0, 1000]`, so it is never pruned.
