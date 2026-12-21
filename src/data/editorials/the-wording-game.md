Alice and Bob alternate playing words from their own lexicographically sorted lists. Alice opens with her smallest word, and each next word must be *closely greater* than the previous one: lexicographically larger with the same first letter, or with the first letter exactly one later in the alphabet. Whoever cannot move loses. Return whether Alice wins with optimal play. Searching the full game tree is exponential, so the trap is treating this as a general game; the sorted lists and the monotone target make it linear.

## The key observation

The last played word only grows, so a player's words are consumed in sorted order. Once a word is smaller than the last played word it can never be played again. Even a word skipped because it was not closely greater is dead: if the player eventually plays a later word `v`, then every skipped word is below `v`, and all future targets are above `v` too. Hence on each turn a player can simply scan forward and play the first qualifying word. Any later choice would permanently discard every word before it, while the earlier choice keeps them all; the opponent's extra options after the smaller word are exactly words below the larger choice, which become dead as soon as that larger word is played. An exchange argument then lets the smaller choice mimic the larger choice's winning line, so the first qualifying word is always optimal.

## Approach

Simulate with two pointers, `i` for Alice's next word (she already played `a[0]`) and `j` for Bob's, plus the last word `w` and a turn flag.

```text
w = a[0]
i, j = 1, 0
bob_to_move = true
loop:
    if bob_to_move:
        if j == len(b): return true
        if closely_greater(b[j], w):
            w = b[j]
            bob_to_move = false
        j += 1
    else:
        if i == len(a): return false
        if closely_greater(a[i], w):
            w = a[i]
            bob_to_move = true
        i += 1
```

Each iteration advances one pointer, so the loop terminates after at most `|a| + |b|` iterations.

## Correctness

The pointer invariant: every word before `i` (or `j`) is smaller than the last played word `w`, hence unplayable forever. It holds initially because `w = a[0]` and Alice's pointer is one past it; when a word fails the test, it is below the next played word and is skipped; when it succeeds, it becomes `w` and the pointer moves past it.

Given the invariant, the simulation plays exactly the sequence produced by always choosing the first qualifying word, and the exchange argument above shows that this greedy choice is optimal. Bob having no word at all (`j == len(b)`) means he cannot move on any turn, so Alice wins; Alice exhausting her list on her turn means she loses. The returned flag is therefore the game's outcome under optimal play.

## Complexity

- **Time:** `O(|a| + |b|)` moves, each with one string comparison of cost up to the word length.
- **Space:** `O(1)` beyond the input.

## Edge cases

- Alice's first word can be so large that Bob's smallest word is not closely greater: Alice wins immediately.
- Single-word lists: the pointer exhausts after at most one move.
- Equal first letters: the lexicographic comparison decides, not just the letter.
- The "letter after" case allows a jump from `a...` to `b...`, which is why only the first letters are compared when they differ.
