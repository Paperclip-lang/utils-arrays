import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { cpSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import test from "node:test";

const root = fileURLToPath(new URL("../", import.meta.url));

function run(t, source, expected) {
  const project = mkdtempSync(join(tmpdir(), "paper-utils-arrays-"));
  t.after(() => rmSync(project, { recursive: true, force: true }));
  const installed = join(project, "paper_modules", "@utils", "arrays");
  cpSync(join(root, "src"), join(installed, "src"), { recursive: true });
  cpSync(join(root, "paperclip.json"), join(installed, "paperclip.json"));
  writeFileSync(join(project, "main.paper"), source);

  const compiler = process.env.PAPER_COMPILER ?? "paper";
  const command = compiler.endsWith(".mjs") ? process.execPath : compiler;
  const args = compiler.endsWith(".mjs") ? [compiler] : [];
  const result = spawnSync(command, [...args, "run", "main.paper", "-O2"], {
    cwd: project,
    encoding: "utf8",
    timeout: 60_000,
  });
  assert.ifError(result.error);
  assert.equal(result.status, 0, result.stderr);
  assert.equal(result.stdout.replaceAll("\r\n", "\n"), expected.join("\n") + "\n");
}

test("sort is stable and moves each managed element without copying it", t => {
  run(t, `
    import extension { sort } from "@utils/arrays";
    class Item {
      key: i32;
      label: string;
      drop(): void { print(this.label); }
    }

    function main(): void {
      const values: Item[] = [
        new Item(2, "first-two"),
        new Item(1, "first-one"),
        new Item(2, "second-two"),
        new Item(1, "second-one"),
        new Item(0, "zero")
      ];
      values.sort((left, right) => left.key - right.key);
      for (let i: usize = 0; i < values.length; i++) print(values[i].label);

      const empty: Item[] = [];
      empty.sort((left, right) => left.key - right.key);
      const singleton: i32[] = [4];
      singleton.sort((left, right) => left - right);
      print(singleton[0]);
    }
  `, [
    "zero", "first-one", "second-one", "first-two", "second-two", "4",
    "second-two", "first-two", "second-one", "first-one", "zero",
  ]);
});

test("copies, transformations and concatenation preserve source order and values", t => {
  run(t, `
    import extension { toSorted, toReversed, map, filter, concat, forEach } from "@utils/arrays";
    function ascending(left: i32, right: i32): i32 { return left - right; }
    function main(): void {
      const values: i32[] = [3, 1, 4, 2];
      const ordered = values.toSorted((left, right) => ascending(left, right));
      ordered.forEach(value => { print(value); });
      print(values[0]);

      const threshold = 2;
      const names = values.toReversed()
        .filter(value => value > threshold)
        .map(value => \`v\${value}\`);
      const extra: string[] = ["end"];
      names.concat(extra).forEach(value => { print(value); });
      print(names.length);
    }
  `, ["1", "2", "3", "4", "3", "v4", "v3", "end", "2"]);
});

test("searches short-circuit, missing values throw, and reduce can own its accumulator", t => {
  run(t, `
    import { ArrayItemNotFound } from "@utils/arrays";
    import extension { findIndex, find, some, every, reduce } from "@utils/arrays";
    function announce(value: i32): bool { print(value); return value == 2; }
    function main(): void {
      const values: i32[] = [1, 2, 3];
      print(values.some(value => announce(value)));
      print(values.every(value => announce(value)));
      print(values.findIndex(value => value == 2));
      print(values.findIndex(value => value == 4));
      const empty: i32[] = [];
      print(empty.some(value => announce(value)));
      print(empty.every(value => announce(value)));

      try {
        print(values.find(value => value >= 2));
        empty.find(value => value == 1);
      } catch (error: ArrayItemNotFound) { print(error.message); }

      const initial = "start";
      print(values.reduce(move initial, (move total, value) => total + \`:\${value}\`));
      print(empty.reduce(41, (total, value) => total + value));
    }
  `, [
    "1", "2", "true", "1", "false", "1", "-1", "false", "true",
    "2", "No array item matched the predicate", "start:1:2:3", "41",
  ]);
});
