A secret digit string and a guess of equal length produce a hint `"xAyB"`: `x` bulls are exact position matches, and `y` cows are the remaining guess digits that could be rearranged into bulls - that is, digits present in both strings outside the bull positions, counted with multiplicity. Lengths reach 1000 and digits repeat, so a naive comparison of every non-bull guess digit against every non-bull secret digit is `O(n^2)` and can also double-count duplicates.

## Approach

One pass over the aligned characters splits positions into bulls and leftovers:

- Equal characters increment the bull count.
- Otherwise, count the secret character and the guess character in separate frequency tables.

After the pass, for each digit `d`, the number of cows it contributes is `min(secretCount[d], guessCount[d])`: a guess digit can only be matched to an equal secret digit, and each side can supply at most its count. Summing over the ten digits gives the total, and the hint is assembled from the two counts.

```text
bulls = 0
cntSecret = counters of 10 digits
cntGuess = counters of 10 digits
for (a, b) in zip(secret, guess):
    if a == b: bulls += 1
    else: cntSecret[a] += 1; cntGuess[b] += 1
cows = sum over digits d of min(cntSecret[d], cntGuess[d])
return f"{bulls}A{cows}B"
```

Excluding bull positions is what makes the counts right: a digit matched as a bull must not also be counted as a cow. For non-bull positions, position is irrelevant to cows - any guess digit can be paired with any equal secret digit - so the matching is a pairing on equal digits, and its maximum size is exactly the sum of the per-digit minima. That proves both that the computed `y` is achievable and that no larger `y` is possible.

## Complexity

- **Time:** `O(n)` - one pass plus a constant-size loop over digits.
- **Space:** `O(1)` - two tables of at most ten counters.

## Edge cases

- All digits in place: `"nA0B"`.
- No shared digits: `"0A0B"`.
- Duplicates: `secret = "1123"`, `guess = "0111"` gives `"1A1B"` - only one of the unmatched `1`s can be a cow.
- Length one: either `"1A0B"` or `"0A0B"`.
