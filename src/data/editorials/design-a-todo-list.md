Implement a `TodoList` class: tasks are added per user with a due date and tags, listed per user or per tag in due-date order, and completed by id. Task ids are global and sequential, starting at 1. The limits are tiny (at most 100 calls per method, unique due dates), so the design matters more than asymptotics. The real traps are ownership and filtering: `completeTask` must do nothing when the task does not belong to that user, and every listing must omit completed tasks.

## Approach

Keep a global `nextId` counter and a map from user id to that user's task list. Each task stores its id, description, due date, a set of tags and a completed flag.

- `addTask`: assign the next id, append to the user's list, re-sort the list by due date, return the id.
- `getAllTasks`: filter the user's list for uncompleted tasks and map to descriptions - the list is already in due-date order.
- `getTasksForTag`: the same, additionally requiring the tag to be in the task's tag set.
- `completeTask`: search only that user's list for the id and set the flag; if the user or the task is absent, do nothing.

```text
nextId = 1
tasksByUser = {}     // userId -> list sorted by dueDate

addTask(userId, desc, dueDate, tags):
    id = nextId; nextId = nextId + 1
    tasksByUser[userId].append({id, desc, dueDate, tags: set(tags), done: false})
    sort tasksByUser[userId] by dueDate
    return id

getAllTasks(userId):
    return [t.desc for t in tasksByUser[userId] if not t.done]

getTasksForTag(userId, tag):
    return [t.desc for t in tasksByUser[userId] if not t.done and tag in t.tags]

completeTask(userId, taskId):
    for t in tasksByUser[userId]:
        if t.id == taskId:
            t.done = true
            return
```

Due dates are unique, so keeping each user's list sorted by due date makes every listing come out in due-date order without re-sorting. The filters `not done` and, for tags, tag membership match the specification exactly. Because ids are global, looking a task up only inside the caller's list enforces the ownership rule: another user's id simply is not found. Marking is idempotent, so completing the same task twice is harmless.

## Complexity

- **Time:** `addTask` is `O(m log m)` for the re-sort of a list of `m` tasks of that user; the other operations are `O(m)`, with at most about $10^4$ tasks overall.
- **Space:** `O(total tasks)` for the stored tasks and their tag sets.

## Edge cases

- Unknown user in a getter: return an empty list; in `completeTask`: no-op.
- Completing an already completed task: no change.
- Completing another user's task id: ignored, because the search is per user.
- A task with no tags never appears in a tag query.
- A tag query after completion excludes the completed task.
- Several users have independent lists, and due dates are unique across all of them.
- Task ids keep increasing globally even across different users.
