We control a nine-button keypad: every lowercase letter is assigned to exactly one button, each button holds at most three letters, and the order within a button is fixed. The first letter on a button costs one press, the second two, the third three. Given a string `s`, minimize the total presses needed to type it. The naive trap is trying to optimize the letter-to-button assignment directly; with 26 letters and 27 slots, the useful structure is that there are exactly nine slots of cost one, nine of cost two, and eight of cost three (one third-position slot is unused for 26 letters).

## The key observation

Only the frequency of each letter matters. If a letter with frequency `x` is placed in a slot of cost `c`, it contributes `x * c`. The available costs form the multiset `{1 repeated 9, 2 repeated 9, 3 repeated 8}`. By an exchange argument, if two letters have frequencies `x >= y` but are assigned costs `c > d`, swapping them changes the total by `x*d + y*c - (x*c + y*d) = (x-y)(d-c) <= 0`. So an optimal assignment puts the largest frequencies on the cheapest slots.

## Approach

- Count the occurrences of each of the 26 letters.
- Sort the 26 counts in descending order (zero counts included; they contribute nothing).
- Walk the sorted counts with a cost that starts at 1 and increases after every nine assignments.
- Add `cost * count` to the answer.

```text
cnt = frequency of each letter in s
sort cnt descending
ans = 0
cost = 1
for i from 1 through 26:
    ans = ans + cost * cnt[i-1]
    if i % 9 == 0:
        cost = cost + 1
return ans
```

After processing `i` letters, the invariant is that the `i` largest frequencies have been matched to the `i` cheapest available slots. The exchange argument shows no assignment can beat that matching: any inversion of frequencies and costs can be swapped without increasing the total. Conversely, the sorted matching is realizable because the slot costs are exactly the fixed keypad capacities, and assigning letters to slots in that order respects the at-most-three rule. Thus the computed sum is the true minimum. Including zero-frequency letters is harmless, since their products are zero.

## Complexity

- **Time:** `O(n + 26 log 26)` - counting the string is linear, and the sort is constant size, effectively `O(n)`.
- **Space:** `O(1)` - a 26-entry frequency array and the sorted copy.

## Edge cases

- A string with one distinct letter: all presses cost one, so the answer is `len(s)`.
- A string containing all 26 letters once: the costs are nine 1s, nine 2s and eight 3s, giving `9 + 18 + 24 = 51`.
- Ties in frequency: any order among equal counts is optimal.
- The 27th slot is never needed for 26 letters, so only eight letters pay cost three.
- Very long strings: frequencies dominate, and the answer fits comfortably in standard integer ranges for the given limits.
