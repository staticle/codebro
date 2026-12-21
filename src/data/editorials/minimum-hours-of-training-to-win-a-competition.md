Two stats - energy and experience - face `n` opponents in order. Each opponent requires strictly more energy and strictly more experience than their own values; winning costs energy equal to their energy and grants experience equal to theirs. Before starting, each training hour adds 1 to either initial stat. Return the minimum hours. The naive trap is summing every deficit up front: earlier wins grant experience, so later experience deficits are often already covered, and pre-training them overcounts. A second trap is using `>=` instead of strict `>`.

## The key observation

Energy only decreases and experience only increases during the competition. So an energy deficit is unavoidable at the moment it appears - no future win gives energy back - while experience gained earlier can satisfy later opponents. Training just enough before each fight, and only when that fight needs it, is optimal because each hour is interchangeable and never wasted.

## Approach

- Walk the opponents in order with current stats `x` (energy) and `y` (experience) and a counter `ans`.
- If `x <= energy[i]`, train `energy[i] + 1 - x` hours and set `x = energy[i] + 1`.
- If `y <= experience[i]`, train `experience[i] + 1 - y` hours and set `y = experience[i] + 1`.
- Fight: `x -= energy[i]` and `y += experience[i]`.
- Return `ans`.

```text
ans = 0
for dx, dy in zip(energy, experience):
    if x <= dx:
        ans += dx + 1 - x
        x = dx + 1
    if y <= dy:
        ans += dy + 1 - y
        y = dy + 1
    x -= dx
    y += dy
return ans
```

At each fight, if the current energy is at most `dx`, no strategy can win it without at least `dx + 1 - x` additional energy hours, because energy never increases on its own; the greedy spends exactly those. For experience the same holds at that moment, and since experience only grows, hours spent on it earlier or later are equivalent - so topping up only when needed loses nothing. By induction the greedy has spent the minimum hours to win the first `i` fights, and extra training beyond what a fight requires never helps. The two stats are handled independently because each hour is assigned to one of them.

## Complexity

- **Time:** `O(n)` - one pass over the opponents.
- **Space:** `O(1)` extra.

## Edge cases

- Already stronger than everyone: 0.
- Equal stat: still a loss, so train to `opponent + 1`.
- An expensive early opponent drains energy and forces training later even when its own values were small.
- Experience from a win can exceed the next opponent's experience, skipping training.
- Both deficits on the same opponent: the two top-ups are added.
- `n = 1`: handle the single fight normally.
