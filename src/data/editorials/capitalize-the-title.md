The task is to re-capitalize a title: every word of one or two letters becomes entirely lowercase, and every longer word gets an uppercase first letter with the rest lowercased. The input is guaranteed to have single spaces between words with no leading or trailing space, which matters: the output can be produced by splitting, transforming each word independently, and rejoining with one space, without preserving the original spacing. The naive trap is to try to preserve some of the original casing or to massage the whole string with index arithmetic; since the rule depends only on each word's length, per-word processing is both simpler and exact.

## Approach

Split `title` on spaces. For each word `w`:

- if `len(w) < 3`, replace it with `w.lower()`;
- otherwise replace it with `w.capitalize()` in Python - first character upper, the rest lower.

Join the transformed words with a single space. The Java and JavaScript references do the same by hand with `substring`/`slice`: uppercase the first character and lowercase the remainder.

```text
words = title.split(" ")
for i in 0 .. len(words) - 1:
    w = words[i]
    if len(w) < 3:
        words[i] = lowercase(w)
    else:
        words[i] = uppercase(w[0]) + lowercase(w[1:])
return join(words, " ")
```

Each word is transformed independently, so the invariant is that after the loop every `words[i]` already satisfies the capitalization rule. Joining with a single space is faithful because the problem guarantees words are separated by exactly one space and nothing else - no information about the original string is lost by discarding the original separators. The result therefore has the required casing on every word and the required spacing.

## Complexity

- **Time:** $O(L)$ where $L$ is the total number of characters - each character is examined a constant number of times.
- **Space:** $O(L)$ for the split words and the joined result (the output itself).

## Edge cases

- A one-word title: the single word is handled by the same rule.
- A word of exactly three letters: it is capitalized, since the test is `< 3`, not `<= 3`.
- A word already in the right case: lowercasing and capitalizing are idempotent.
- One-letter words such as `"i"` or `"a"`: they stay lowercase.
- All-caps input: every word is normalized, so no uppercase letter survives except the first of a long word.
