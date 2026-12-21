The string consists only of `'a'` and `'b'`; decide whether every `'a'` appears before every `'b'`. Length is at most 100, so anything passes, but the naive trap is a scan with several counters comparing positions - easy to get wrong around runs like `"aaabbb"` or strings with only one letter. Sorting the string and comparing would also work, but it is `O(n log n)` and says less about why the condition holds.

## The key observation

The condition fails exactly when some `'b'` is followed later by an `'a'`. Whenever that happens, walk from that `'b'` to that `'a'`: there is a first `'a'` after the `'b'`, and the character right before it is a `'b'`. So failure is equivalent to the substring `"ba"` occurring somewhere. Conversely, a `"ba"` pair directly witnesses a `'b'` before an `'a'`.

## Approach

The reference is the equivalence in one line: the string is valid iff it does not contain `"ba"`.

```text
return "ba" not in s
```

If `"ba"` occurs at positions `i, i+1`, the `'b'` at `i` precedes the `'a'` at `i+1`, so the answer is false. If `"ba"` does not occur, suppose some `'b'` preceded a later `'a'`; the first `'a'` after that `'b'` would be preceded by a `'b'`, a contradiction. So no `'b'` precedes any `'a'`, which is exactly the required condition, including the vacuous cases where one letter is absent.

## Complexity

- **Time:** `O(n)` - one substring search over at most 100 characters.
- **Space:** `O(1)`.

## Edge cases

- `"bbb"`: true - there are no `'a'`s, so the condition holds vacuously.
- `"aaa"`: true, symmetrically.
- `"ab"`: true; `"ba"`: false.
- `"aabbaa"`: false - a `"ba"` exists at index 2.
- `"bbaa"`: false - every `b` precedes every `a`.
- `"aaabbb"`: true - a sorted string with only these letters is always valid.
