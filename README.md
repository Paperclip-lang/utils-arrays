# @utils/arrays

Generic methods for dynamic Paper arrays. Requires Paper compiler [`b3876b8`](https://github.com/Paperclip-lang/paper-compiler/commit/b3876b8) or newer. This repository contains the source package. To try it locally, run [the example](examples/basic.paper) with that compiler, or place the package under `paper_modules/@utils/arrays` in your project to use the import below.

```ts
import extension { sort, filter, map } from "@utils/arrays";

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
| `sort(compare)` | Sorts in place and returns `void`. The sort is stable and transfers managed elements without copying them. |
| `toSorted(compare)` | Copies the array, sorts the copy and returns it. |
| `toReversed()` | Returns a new array with copies of the elements in reverse order. |
| `map(transform)` | Returns an array of the callback results, in order. |
| `filter(predicate)` | Returns a new array with copies of the matching elements. |
| `find(predicate)` | Returns a copy of the first match. Throws the checked `ArrayItemNotFound` exception if there is no match. |
| `findIndex(predicate)` | Returns the first matching index as `isize`, or `-1` when absent. |
| `some(predicate)`, `every(predicate)` | Test whether any or all elements match, with short-circuiting. On an empty array, they return `false` and `true`, respectively. |
| `forEach(visit)` | Calls the callback on each element in order. |
| `reduce(initial, combine)` | Folds left from a required initial value. For a managed accumulator, transfer the initial value and declare the first callback parameter `move`. |
| `concat(other)` | Returns a new array with copies of the receiver's elements followed by copies of the other array's elements. |

The comparator returns a negative number, zero, or a positive number according to the order of its two arguments. It must describe a consistent ordering. Sorting takes O(n log n) time and O(n) auxiliary space, excluding the comparator's work. Callbacks run synchronously, receive elements as borrowed inputs and may have scoped captures. Copying operations follow Paper's ordinary memory-domain and export rules. In-place sorting of managed elements requires the array's memory domain to be active.

Import each method you want with `import extension`. Use a regular import for the `ArrayItemNotFound` class.
Pass a scoped callback or a callback literal. To use a named function as the comparator, wrap the call in an arrow, as in `values.sort((a, b) => compare(a, b))`.

Run the example with `paper run examples/basic.paper`. Run the tests with `node --test`. Set `PAPER_COMPILER` to a compiler executable or to the development driver's `bin/paper.mjs` to select a compiler explicitly.
