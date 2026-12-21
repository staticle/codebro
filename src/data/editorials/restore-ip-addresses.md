A digit string must be split by inserting exactly three dots into four parts, each a number from 0 to 255 written without leading zeros (except the single digit `0`). The naive trap is to try every dot placement and validate loosely: a range check alone accepts `"01"` or `"001"`, and splitting into the wrong number of parts is easy to miss. The string length is at most 20, so an exhaustive but well-pruned search is entirely fine.

## Approach

Backtrack over the next starting index `i` and the list of parts `t` built so far:

- If `i` is at the end and `t` has exactly four parts, join them with dots and record the address.
- If `i` is at the end with fewer parts, or `t` already has four parts, stop.
- Otherwise try every end `j` from `i` up to `min(i + 3, n) - 1`: a part has at most three digits, so the loop bound is the first pruning rule. Accept `s[i..j]` only if it is `"0"` or does not start with `0`, and its numeric value is at most 255. Append it, recurse from `j + 1`, then pop.

```text
check(i, j):
    if s[i] == '0' and i != j:
        return false
    return int(s[i..j]) <= 255

dfs(i):
    if i == n and len(t) == 4:
        ans.append(join(t, ".")); return
    if i == n or len(t) == 4:
        return
    for j in i .. min(i + 3, n) - 1:
        if check(i, j):
            t.append(s[i..j])
            dfs(j + 1)
            t.pop()

dfs(0)
return ans
```

Why it is correct: every recorded address consists of four parts that cover `s` in order and were each accepted by `check`, which enforces exactly the two validity rules - no leading zero unless the part is the single digit `0`, and value at most 255. Conversely, take any valid address: walking its four parts in order, each boundary is at most three characters ahead, each part passes `check`, and the final call sees `i == n` with four parts, so the exact same path is explored and recorded. Different addresses have different dot positions, hence different recorded strings; equal ones follow the same boundaries, so nothing is duplicated.

## Complexity

- **Time:** at most 3 choices at each of 4 levels, so `O(3^4)` recursive calls, each doing `O(1)` slicing work on parts of length at most 3 - effectively constant for `n <= 20`.
- **Space:** `O(4)` recursion depth and parts buffer, plus the output.

## Edge cases

- `"0000"`: only `0.0.0.0` - the leading-zero rule permits each part as the single digit zero.
- Length below 4 or above 12: no split can produce four non-empty parts of at most three digits, so the answer is empty.
- `"25525511135"`: two valid addresses, `255.255.11.135` and `255.255.111.35`.
- `"010010"`: leading zeros force `0.10.0.10` and `0.100.1.0`.
- `"1111"`: only `1.1.1.1`, since four parts must each be one digit.
