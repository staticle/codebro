You are given a string `s` of length at most 100 consisting only of the characters `'1'` and `'2'`. You may delete any characters without reordering, and must return the largest possible even integer representable by the remaining characters, or the empty string if none exists. The trap is treating this as a search over subsequences or a dynamic program: the parity condition pins the answer down completely, and the reference solution is a single right-strip.

## The key observation

A number is even exactly when its last digit is even, and the only even digit available is `'2'`. So every valid answer must end in `'2'`. Since all digits are at least 1 there is no leading-zero concern, and among strings over `{'1','2'}` a longer one is always numerically larger. The best answer is therefore the longest prefix of `s` that ends in `'2'` - everything up to and including the last `'2'` in the string.

## Approach

Strip trailing `'1'`s. The Python reference is `s.rstrip("1")`, Go uses `strings.TrimRight(s, "1")`, TypeScript and JavaScript use the regex `s.replace(/1+$/, '')`, and Java, Rust, PHP and Kotlin walk an index down from the end while the character is `'1'`, returning the prefix before it.

```text
i = len(s)
while i > 0 and s[i-1] == '1':
    i -= 1
return s[0 .. i-1]
```

Correctness: the strip removes a suffix of `'1'`s and stops at the first character that is not `'1'`, which must be `'2'` - the last `'2'` of `s` - or at the empty string when `s` contains no `'2'` at all. If `s` ends in `'2'`, nothing is removed and the whole string is returned, which is the largest even value possible. If `s` ends in `'1'`, the result is the prefix through the last `'2'`. Any even subsequence must end in `'2'`; among subsequences ending at that same last `'2'`, keeping every earlier character maximizes the length, hence the value. Deleting any character before the last `'2'` only shortens the number without changing its final digit, so it can never help.

## Complexity

- **Time:** $O(n)$ - one right-to-left scan of the string.
- **Space:** $O(n)$ for the returned string; the index-walking variants use $O(1)$ extra.

## Edge cases

- `"1"`: no `'2'` exists, every character is stripped, answer is `""`.
- `"1112"`: ends in `'2'`, nothing is stripped, the whole string is returned.
- `"221"`: the trailing `'1'` is stripped, answer `"22"`.
- All-`'1'` strings: everything is stripped, answer `""`.
- `"2"`: the trivial even answer is the whole string.
