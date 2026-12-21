For each query string, decide whether it equals `pattern` with only lowercase letters inserted anywhere. The sizes are small (at most 100 characters each), but the naive trap is treating this as generic subsequence matching: uppercase letters are the crux. Since only lowercase letters may be inserted, an uppercase letter in a query can never be skipped - it must be matched by the pattern exactly, in order.

## Approach

For each query `q`, run a two-pointer check against the pattern `p`.

- `i` walks `q`, `j` walks `p`.
- While `j < len(p)`: skip `q[i]` while it is lowercase and differs from `p[j]`. If `i` is exhausted or `q[i] != p[j]`, return false. Otherwise advance both pointers.
- Once `p` is consumed, skip any remaining lowercase characters of `q`; return true only if `i` reached the end, since a leftover uppercase letter is mandatory and unmatched.

```text
check(q, p):
    i = 0
    j = 0
    while j < len(p):
        while i < len(q) and q[i] != p[j] and q[i] is lowercase:
            i += 1
        if i == len(q) or q[i] != p[j]:
            return false
        i += 1
        j += 1
    while i < len(q) and q[i] is lowercase:
        i += 1
    return i == len(q)

answer = [check(q, p) for q in queries]
```

Every skipped character is lowercase, so it can be explained as an insertion, and the greedy skip never passes an uppercase letter or a character equal to the current pattern character - it never skips something that had to be matched. If `q[i]` is uppercase and differs from `p[j]`, no alignment can work: that uppercase is mandatory, and pattern characters must appear in order, so nothing later can absorb it either. If the scan consumes the pattern and only lowercase remains, the matched positions are an embedding of the pattern and every other query character is an insertion - a valid match. Both directions together make the check exact.

## Complexity

- **Time:** `O(|q| + |p|)` per query, since both pointers only move forward - `O(sum |q| + Q|p|)` overall.
- **Space:** `O(1)` per check, plus `O(Q)` for the answer.

## Edge cases

- Extra uppercase letter in the query: false, e.g. `"FooBarTest"` against `"FB"`.
- Query shorter than the pattern: false.
- Pattern contains an uppercase letter absent from the query: false.
- Query all lowercase with a non-empty pattern: false.
- Matching is case-sensitive: `F` never matches `f`.
- One pattern is checked against many queries; the pattern is never modified.
