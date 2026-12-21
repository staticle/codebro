A three-digit integer `n` is *fascinating* when concatenating `n`, `2n` and `3n` yields a number containing each digit `1` through `9` exactly once and no `0`. The check is over a tiny fixed amount of data, so the interesting part is getting the condition exactly right: the concatenation is not always nine digits - for `n = 999` it is `99919982997`, eleven characters - and it may contain zeros, repeated digits, or both. The trap is to test only "all digits distinct" or to assume the length is 9, which misses zeros and duplicates in longer strings.

## Approach

Build the concatenated string and compare its sorted digits against the target:

- `s = str(n) + str(2 * n) + str(3 * n)` (the JS reference uses a template literal).
- Return `sorted(s) == "123456789"` (JS: `s.split("").sort().join("") === "123456789"`).

Sorting turns the multiset of characters into a canonical form. The target `"123456789"` is the unique sorted string over exactly the digits 1-9, each once. So equality holds iff `s` has length 9, contains no `0`, and contains every digit 1-9 exactly once - all three requirements collapse into one comparison, and a longer or zero-containing string can never match because its sorted form has a different length or a leading `0`.

```text
isFascinating(n):
    s = text(n) + text(2 * n) + text(3 * n)
    return join(sorted(s)) == "123456789"
```

Invariant: for any string `s`, `sorted(s)` equals `"123456789"` iff `s` is a permutation of the digits 1-9. The forward direction reads the characters of the target off the sorted string; the reverse direction is immediate since sorting a permutation gives the same sorted string. Hence the function returns `true` exactly for fascinating numbers.

## Complexity

- **Time:** `O(d log d)` with `d <= 11` characters - constant work, effectively `O(1)`.
- **Space:** `O(d)` for the string and its sorted copy.

## Edge cases

- `n = 192`: `192384576` sorts to `123456789` - `true`.
- `n = 100`: `100200300` contains zeros and repeats - `false`.
- `n = 999`: `2n` and `3n` are four digits each, so the length is 11 - `false` without any special check.
- `n` where `2n` or `3n` is four digits (e.g. `n = 500`): the length mismatch alone rejects it.
- A zero anywhere (e.g. `n = 105`) makes the sorted string start with `0` - `false`.
- Repeated non-zero digits produce a sorted string that differs from the target - `false`.
