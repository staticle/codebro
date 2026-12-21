Each course occupies a continuous block of `duration` days and must end by its `lastDay`, one course at a time, starting on day 1. We want the largest number of courses, not the earliest finish. With up to $10^4$ courses, a day-by-day DP over deadlines is uncomfortably large, and the naive greedy - sort by deadline and take every course that still fits - is wrong: a long course with an early deadline can occupy the slot of several short ones. Sorting by duration alone ignores the deadlines in the other direction.

## Approach

Sort the courses by `lastDay` ascending, so when a course is considered, every course already chosen has an earlier or equal deadline. Keep a max-heap of the durations of the chosen courses and their total. For each course, push its duration and add it to the total. If the total now exceeds the current deadline, the chosen set is infeasible: remove the longest course from the heap and subtract it from the total, repeating until the set fits again. The answer is the final heap size.

Evicting the longest course is what makes the greedy correct. Among sets of the same size, a smaller total duration leaves more room for future deadlines, so a set that maximizes count and minimizes total time dominates every alternative. When a new course breaks feasibility, every feasible set containing it plus the previous choices must lose at least one course, so the count cannot grow; dropping the largest keeps the count and leaves the smallest possible total.

```text
sort courses by lastDay ascending
heap = empty max-heap
total = 0
for (duration, lastDay) in courses:
    push duration onto heap
    total += duration
    while total > lastDay:
        total -= pop maximum from heap
return size(heap)
```

After each course the heap holds a feasible set: its total duration is at most the current deadline, and scheduling its courses in deadline order finishes each one on time, because the subset with deadlines up to any $d$ has total duration at most the total that was feasible when $d$ was processed. The heap is also maximum-cardinality and, among sets of that cardinality, has minimum total duration. The eviction rule maintains that invariant: an infeasible set must drop at least one course, and dropping the longest preserves the most capacity for later courses. By induction the final size is optimal.

## Complexity

- **Time:** $O(n \log n)$ - sorting plus one heap push per course and at most one pop per course.
- **Space:** $O(n)$ for the heap in the worst case.

## Edge cases

- `[[1,2]]`: the course fits, answer 1.
- `[[3,2],[4,3]]`: each duration exceeds its own deadline, both are pushed and popped, answer 0.
- Equal deadlines: any order among them works; the heap still keeps the shortest durations.
- A course whose duration alone exceeds its deadline is immediately evicted.
- All courses fit: nothing is popped and the answer is the course count.
- Duplicate courses: each is an independent heap entry.
