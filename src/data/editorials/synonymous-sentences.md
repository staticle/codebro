We are given pairs of synonymous words and a sentence. Synonyms are an equivalence relation - the relation is symmetric and transitive - and we must output every sentence obtained by replacing each word with any word from its equivalence class, sorted lexicographically. The naive traps are using the pairs as direct one-step replacements (missing that `happy`, `joy` and `cheerful` all become interchangeable through a chain) and emitting unsorted or duplicate sentences. The limits are tiny: at most 10 pairs and 10 words in the sentence.

## Approach

1. Collect all distinct words appearing in `synonyms`, and run a union-find over them, unioning each pair.
2. Group the words by their root and sort each group lexicographically.
3. Split `text` into words. Run a DFS over positions: if the current word is not in any synonym group, keep it and recurse; otherwise try every word of its sorted group in order and recurse.
4. When the position passes the end, join the chosen words with spaces and append to the output.

```text
uf = union-find over distinct synonym words
for (a, b) in synonyms: uf.union(a, b)

group[root] = sorted words with that root
sentence = text.split()
ans = [], chosen = []
dfs(i):
    if i == len(sentence):
        ans.append(join(chosen, " "))
        return
    if sentence[i] not in index:
        chosen.push(sentence[i]); dfs(i + 1); chosen.pop()
    else:
        for w in group[uf.find(index[sentence[i]])]:
            chosen.push(w); dfs(i + 1); chosen.pop()
dfs(0)
```

Union-find computes the transitive closure of the pairs, so each group is exactly one equivalence class and every member can replace every other. The DFS enumerates the Cartesian product of the classes of the sentence's words, so every emitted sentence is obtainable by valid replacements, and every valid sentence corresponds to exactly one DFS path - no duplicates are possible. Sorting each group and exploring in order makes the output lexicographically sorted: for two different sentences, consider the first position where they differ; the DFS tries that position's alternatives in sorted order, and fully finishes all sentences with the earlier choice before the later one. Words without synonyms are fixed and do not affect the ordering argument.

## Complexity

- **Time:** $O(P\,\alpha(W) + W \log W + O)$ for $P$ pairs and $W$ distinct synonym words, where $O$ is the total output size - the product of the group sizes times the sentence length.
- **Space:** $O(W)$ for the union-find and groups, plus $O(\text{words})$ recursion depth and the output.

## Edge cases

- No synonyms: the only sentence is the original text.
- A word that appears in no pair stays unchanged.
- Chains such as `a-b`, `b-c`: all three words form one group.
- Several disconnected groups: their choices multiply in the output.
- The text may contain words that look like synonyms but are absent from the pairs: they are left alone.
- The original text is always among the results, since each class contains the original word.
