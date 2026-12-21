A shuffled sentence is made by appending each word's 1-indexed position to the word and then permuting the words. We must reconstruct the original sentence. There are at most nine words, the positions are the digits `1` through `9`, and words are separated by single spaces. The naive trap is to sort the shuffled words by their trailing digit as text and then strip it; that happens to work for one-digit positions but obscures the real structure. The digit already identifies the exact destination, so no comparison sort is needed.

## Approach

Split the string on spaces. Allocate an output array with one slot per word. For each shuffled word, read its last character as the position, convert it to a zero-based index, and place the word without that last character into that slot. Finally join the slots with single spaces.

```text
words = split(s, " ")
answer = new array of length words.length

for w in words:
    position = integer(w[last character])
    answer[position - 1] = w without its last character

return join(answer, " ")
```

Each position appears exactly once because the input is a genuine shuffled sentence: the original had one word at every index from 1 to the number of words. Direct placement therefore fills every slot exactly once, with no gaps or collisions. Removing only the final character is correct because the appended position is a single digit and the words themselves contain only letters. Joining in index order restores the original word order.

## Complexity

- **Time:** `O(L)` for the total input length `L` - splitting, one pass over the words, and joining each cost linear work in the characters they touch.
- **Space:** `O(L)` for the split words and the reconstructed sentence; the output itself is unavoidable.

## Edge cases

- A single-word sentence: the only word is placed at index 0 and returned without its digit.
- A word at position 9: the array has at least nine slots, and the digit conversion handles it like any other.
- Mixed uppercase and lowercase letters: they are copied unchanged; only the final digit is removed.
- No leading or trailing spaces are present by the constraints, so a plain split is sufficient.
- The input order is arbitrary; placement by digit makes the original permutation irrelevant.
