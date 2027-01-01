# @utils/arrays

Generic methods for dynamic Paper arrays. Requires Paper 0.12.0 or later.

```sh
paperclip add @utils/arrays@0.2.0
```

```ts
import extension * from "@utils/arrays";

function main(): void {
    const values: i32[] = [4, 1, 3, 2];
    values.sort((left, right) => {
        if (left < right) return -1;
        if (left > right) return 1;
        return 0;
    });

    const threshold = 2;
    const doubled = values.filter(value => value >= threshold).map(value => value * 2);
    print(doubled[0]); // 4
}
```

| Method | Behavior |
| --- | --- |
| `sort(compare)` | Sorts in place and returns `void`. It preserves the relative order of equal elements and transfers managed elements without copying them. If the comparator throws, the array keeps its original order. |
| `toSorted(compare)` | Copies the array, sorts the copy and returns it. |
| `toReversed()` | Returns a new array with copies of the elements in reverse order. |
| `map(transform)` | Returns an array of the callback results, in order. |
| `filter(predicate)` | Returns a new array with copies of the matching elements. |
| `(move values).filterMove(predicate)` | Consumes the source array and transfers matching elements in order. Discarded elements are dropped. |
| `find(predicate)` | Returns a copy of the first match. Throws the checked `ArrayItemNotFound` exception if there is no match. |
| `findIndex(predicate)` | Returns the first matching index as `isize`, or `-1` when absent. |
| `some(predicate)`, `every(predicate)` | Test whether any or all elements match, with short-circuiting. On an empty array, they return `false` and `true`, respectively. |
| `forEach(visit)` | Calls the callback on each element in order. |
| `reduce(initial, combine)` | Folds left from a required initial value. For a managed accumulator, transfer the initial value and declare the first callback parameter `move`. |
| `concat(other)` | Returns a new array with copies of the receiver's elements followed by copies of the other array's elements. |

The comparator returns a negative number, zero, or a positive number according to the order of its two arguments. It must describe a consistent ordering. Sorting takes O(n log n) time and O(n) auxiliary space, excluding the comparator's work. Callbacks run synchronously, receive elements as borrowed inputs and may have scoped captures. Copying operations follow Paper's ordinary memory-domain and export rules. In-place sorting of managed elements requires the array's memory domain to be active.

Callback-based methods propagate the checked errors of their callbacks. For example, `values.map(value => parse(value))` requires catching or declaring the exceptions of `parse`. When explicitly providing the method's type arguments, use `void` as the final argument for a nonthrowing callback, as in `values.map<i32, string, void>(value => "item")`.

`filter`, `find`, `toSorted`, `toReversed`, and `concat` copy elements. A class with `drop` must provide its own `clone()` method for these operations. Use `filterMove` to select resources that only support ownership transfer.

Use `import extension * from "@utils/arrays"` to bring all extension methods into the current module, or list the methods you want with `import extension { sort, map } from "@utils/arrays"`. Import the `ArrayItemNotFound` class separately.
Pass a scoped callback or a callback literal. To use a named function as the comparator, wrap the call in an arrow, as in `values.sort((a, b) => compare(a, b))`.

Run the example with `paper run examples/basic.paper`. Run the tests with `node --test`. Set `PAPER_COMPILER` to a compiler executable or to the development driver's `bin/paper.mjs` to select a compiler explicitly.
