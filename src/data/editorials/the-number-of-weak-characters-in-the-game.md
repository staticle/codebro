A character is weak if some other character beats it strictly on both attack and defense. With up to 10^5 characters, the pairwise check is 10^10 comparisons - too slow. The natural fix is to sort by attack descending and track the best defense seen; the subtlety is ties: two characters with the same attack must not make each other weak, because the comparison is strict. Sorting only by attack and updating the running maximum inside a tie group creates exactly those false positives.

## The key observation

Process characters from strongest attack to weakest. Within one attack value, order defenses ascending: then a character's running maximum can only come from a strictly stronger attack or from an equal-attack character with defense no larger than its own - and the latter can never satisfy `defense < max`.

## Approach

- Sort `properties` by attack descending, and by defense ascending when attacks are equal.
- Keep `mx = 0`, the largest defense seen so far.
- For each character in order: if its defense is less than `mx`, count it as weak; then update `mx` with its defense.
- Return the count.

```text
sort properties by (-attack, defense)
ans = 0
mx = 0
for (attack, defense) in properties:
    if defense < mx:
        ans += 1
    mx = max(mx, defense)
return ans
```

For a character with defense `d`: if some earlier character had strictly greater attack and defense, then `mx >= that defense > d`, so it is counted - no truly weak character is missed. Conversely, suppose `d < mx`. The maximum came from some processed character. If it had equal attack, then by the ascending-defense order its defense is at most `d`, contradicting `mx > d`; so it has strictly greater attack, and the character really is weak. Thus the count is exact, and the tie order is exactly what makes the converse argument work.

## Complexity

- **Time:** `O(n log n)` for the sort plus one linear scan.
- **Space:** `O(1)` beyond the sort.

## Edge cases

- All attacks equal: answer 0, since no one can be strictly stronger in attack.
- Two identical characters: neither is weak.
- Attacks and defenses both strictly increasing: sorted descending by attack gives descending defense, so all but the first are counted.
- One dominating character with maximum attack and defense: every other character is weak.
- Defenses up to 10^5: `mx` initialized to 0 is below every valid defense.
- Duplicate pairs: each copy is judged independently.
