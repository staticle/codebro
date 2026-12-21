Reorder an array of logs so that letter-logs (everything after the identifier is lowercase letters) come first, sorted lexicographically by their contents and then by identifier; digit-logs follow in their original relative order. There are at most 100 logs, so efficiency is not the issue - getting the ordering rules exactly right is. The naive traps are sorting by the whole string (which lets the identifier dominate the content) and sorting digit-logs along with everything else (which destroys their required input order).

## Approach

Split each log at its first space into an identifier and the rest. Classify by the first character of the rest, and build a sort key:

- Letter-log: `(0, rest, identifier)`.
- Digit-log: `(1,)`.

Then sort with a stable sort using this key.

```text
def key(log):
    id, rest = log.split(" ", 1)
    if rest[0] is a letter:
        return (0, rest, id)
    return (1,)

return stable_sort(logs, key)
```

In Python, `sorted` is stable and compares tuples lexicographically: every letter-log key starts with `0`, so all of them precede `1`-keyed digit-logs; among letter-logs, `rest` is compared first and `id` breaks ties. All digit-log keys are the equal tuple `(1,)`, so stability leaves them in input order. The C++ reference expresses the same rules in a comparator over `stable_sort`, extracting identifier and content with `find(' ')`.

## Correctness

The key orders any letter-log before any digit-log because `0 < 1`. Two letter-logs are ordered by content, then identifier, exactly as required. Two digit-logs have identical keys, and a stable sort preserves their original relative order. Since the key is a total preorder matching every stated rule, the sorted output satisfies all three conditions; the rules also determine the letter-log order uniquely, so the result is the required arrangement.

## Complexity

- **Time:** `O(n log n * L)` for `n` logs of length at most `L`, dominated by string comparisons during sorting; splitting costs `O(n * L)`.
- **Space:** `O(n * L)` for the key strings and the sorted output.

## Edge cases

- Two letter-logs with identical contents: the identifier breaks the tie lexicographically.
- All logs are digit-logs: the output equals the input.
- All logs are letter-logs: no digit section is needed.
- A single log: returned unchanged.
- Classification depends on the content's first character, not the identifier - `a1 9 2 3 1` is a digit-log while `zo4 4 7` is too, but `g1 act car` is a letter-log.
- Contents may contain spaces; comparing the whole remainder as one string is the intended lexicographic content order.
- Digit-log contents are compared by nothing at all - only stability preserves their order.
