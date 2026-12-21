Turn `caption` into a `#camelCase` tag: every word lowercased except the first letter of each word after the first, keep only letters (plus the leading `#`), then truncate to 100 characters. The trap is doing the steps out of order or forgetting that `#` consumes one of the 100 characters - a long caption must end at 99 letters - and that the rest of each word is lowercased even if the input shouted it.

## Approach

Split on whitespace, lowercase every word, capitalize the first letter of every word except the first, join, prefix `#`, and slice to 100 characters. The reference spells it as `capitalize()` on every word, then `lower()` on the first one, then `# + join(words)[:99]`.

```text
words = caption.split on whitespace
for each word: word = capitalize(word)   // first upper, rest lower
if words is not empty: words[0] = lower(words[0])
tag = "#" + join(words)
return tag[0..99]
```

After normalization each word has exactly the required casing: the first word all lowercase, every later word with an uppercase initial and lowercase remainder - the definition of camelCase over the words. The input contains only letters and spaces, so the only non-letter character ever present is the added `#`, and it is kept; whitespace disappears in the split. Truncating to 100 characters (99 after the `#`) applies the limit last, as the statement orders it.

## Complexity

- **Time:** `O(L)` for `L = caption.length` - splitting, normalizing and joining each touch every character once.
- **Space:** `O(L)` for the word list and the result.

## Edge cases

- One word: the whole tag is lowercase, e.g. `#leetcode`.
- Mixed casing in the input: everything is lowered except the first letter of later words.
- Multiple consecutive spaces: splitting on whitespace collapses them.
- A caption of only spaces: no words, so the tag is just `#` (the Python reference guards this).
- A caption of 100+ characters: the result is exactly `#` plus 99 letters.
- The `#` counts toward the 100-character limit.
- Single-letter words after the first: they become one uppercase letter.
