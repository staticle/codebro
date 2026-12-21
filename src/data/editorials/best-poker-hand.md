Five cards, given as ranks and suits, are classified into exactly four hands, best to worst: `"Flush"` (same suit), `"Three of a Kind"`, `"Pair"`, `"High Card"`. The trap is over-engineering: real poker evaluation (straights, full houses) is not asked for, and checking rank-based hands before the flush gives wrong answers when both apply.

## Approach

- Check the flush first: all five suits equal.
- Then count ranks: a count of at least 3 means Three of a Kind.
- Otherwise a count of 2 means Pair.
- Otherwise High Card.

```text
if all suits equal: return "Flush"
cnt = frequencies of ranks
if max(cnt.values()) >= 3: return "Three of a Kind"
if max(cnt.values()) == 2: return "Pair"
return "High Card"
```

The checks run in decreasing strength order, and each condition matches its definition exactly: equal suits is a flush, three equal ranks is three of a kind, two equal ranks is a pair. Checking flush first makes it override every rank hand, as specified; checking 3 before 2 handles a full house (`3 + 2`) as Three of a Kind; a hand with two separate pairs still contains a pair. If none matches, five distinct ranks remain - a high card. For example `ranks = [4,4,2,4,4], suits = ["d","a","a","b","c"]` is not a flush, has four equal ranks, and returns `"Three of a Kind"`.

## Complexity

- **Time:** `O(1)` - five cards.
- **Space:** `O(1)` - a rank counter of at most 14 slots.

## Edge cases

- Flush plus three of a kind: `"Flush"` wins.
- Full house `3 + 2`: `"Three of a Kind"` (there is no full-house category here).
- Two pairs: `"Pair"`.
- Five distinct ranks, mixed suits: `"High Card"`.
- Ranks are `1..13` and suits `'a'..'d'`; no card repeats rank and suit.
- Return strings are case-sensitive: exactly `"Flush"`, `"Three of a Kind"`, `"Pair"`, `"High Card"`.
