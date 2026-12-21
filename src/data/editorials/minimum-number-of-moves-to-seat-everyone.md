There are $n$ seats and $n$ students at integer positions on a line. In one move a student shifts one position left or right; every student must finish in a distinct seat, and several seats or students may initially share a position. The task is the minimum total number of moves. With $n \le 100$, trying every assignment of students to seats is $n!$ - hopeless - while a greedy that sends each student to the nearest free seat can be wrong: with seats at 1 and 100 and students at 99 and 100, the student at 99 grabs seat 100 first and the other walks 99 steps, whereas giving seat 100 to the student already there and sending 99 to seat 1 costs only 98. The reference solution avoids both traps by sorting.

## The key observation

For points on a line, crossings never help. Suppose students at $a \le b$ are assigned to seats $c \le d$ in the opposite order ($a \to d$, $b \to c$). Then $|a-c| + |b-d| \le |a-d| + |b-c|$: swapping the two assignments cannot increase the total. Repeating this uncrossing turns any assignment into the order-preserving one, so pairing the $i$-th smallest student with the $i$-th smallest seat is optimal.

## Approach

The reference sorts `seats` and `students`, then sums the absolute differences position by position:

```text
sort(seats)
sort(students)
moves = 0
for i in 0 .. n - 1:
    moves += |seats[i] - students[i]|
return moves
```

The exchange argument above proves the sorted pairing is optimal: any assignment with a crossing can be uncrossed without increasing its cost, and after finitely many swaps it becomes the sorted pairing. Since every seat is used exactly once, that pairing is exactly what the loop computes. Each term $|seats[i] - students[i]|$ is also the exact number of unit moves needed by that student, so the sum is attainable.

## Complexity

- **Time:** $O(n \log n)$ - dominated by the two sorts; the summation is $O(n)$.
- **Space:** $O(1)$ extra, since both sorts are in place (ignoring the $O(\log n)$ sort stack).

## Edge cases

- $n = 1$: one student and one seat, the answer is their distance.
- Duplicate positions: equal values end up adjacent and pair arbitrarily.
- A student already in a seat: that pair contributes zero.
- Already aligned arrays: the sum is zero.
- All students on one side of all seats: the sorted order handles the one-way traffic.
- Positions are bounded by 100, so a counting sort would work too, but the reference uses comparison sort.
