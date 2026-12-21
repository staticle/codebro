Find the longest common prefix shared by any number from `arr1` and any number from `arr2`, returned as a digit count (0 if none). Both arrays can hold `5 * 10^4` values of up to 9 digits, so comparing every cross pair is `O(n1 n2)` and too slow. The trap is to compare strings pairwise, or to forget that the prefix must be shared across the two arrays - prefixes within one array do not count.

## The key observation

A common prefix of `x` and `y` is just a prefix of `x` that also happens to be a prefix of `y`. So collect every prefix of every `arr1` value into a hash set, then for each `arr2` value strip digits from the right until a prefix is found in the set. Numeric order matches prefix order (there are no leading zeros), so the largest prefix found is also the longest, and its digit count is the answer.

## Approach

- Build `seen`: for each `x` in `arr1`, insert `x`, `x // 10`, `x // 100`, ... while positive.
- For each `x` in `arr2`, repeatedly check `x` against `seen`; on the first hit record `max(best, x)` and stop stripping; otherwise `x //= 10`.
- Return the number of digits of `best` (0 when nothing matched).

```text
seen = set()
for x in arr1:
    while x > 0:
        seen.add(x)
        x //= 10

best = 0
for x in arr2:
    while x > 0:
        if x in seen:
            best = max(best, x)
            break
        x //= 10
return digits(best)   # 0 if best == 0
```

Every value in `seen` is a prefix of some `arr1` number, and a hit during the second loop is a prefix of an `arr2` number, so each hit is a genuine common prefix. For a fixed `x`, stripping from the longest prefix down and breaking at the first hit finds its longest common prefix, because any shorter prefix is a suffix of the found one and would only be smaller. Taking the maximum over all `x` therefore gives the longest (equivalently largest) common prefix overall. Conversely, any common prefix of a pair is inserted in the first loop and would be encountered while stripping the second value, so nothing is missed.

## Complexity

- **Time:** `O((n1 + n2) * d)` where `d <= 9` is the digit count - each value is stripped at most `d` times.
- **Space:** `O(n1 * d)` for the set of prefixes.

## Edge cases

- No shared first digit (`[1,2,3]` vs `[4,4,4]`): answer `0`.
- One number is a prefix of another (`[56]` vs `[5654]`): the full shorter number matches, length `2`.
- `[1,10,100]` vs `[1000]`: the largest common prefix is `100`, answer `3`.
- Single-digit numbers: the set holds just the digit; the answer is `0` or `1`.
- The full number can be the common prefix, not just a proper prefix.
