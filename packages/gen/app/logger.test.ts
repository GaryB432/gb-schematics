import { log as clack } from "@clack/prompts";
import { test } from "node:test";

import { log } from "./logger.ts";

const levels = ["error", "info", "success"] as const;

test("the logger exposes only the levels the generator uses", (t) => {
  t.assert.deepEqual(Object.keys(log).sort(), levels);
});

for (const level of levels) {
  test(`log.${level} forwards a single message to Clack`, (t) => {
    const write = t.mock.method(clack, level, () => undefined);

    log[level]("example");

    t.assert.equal(write.mock.callCount(), 1);
    t.assert.deepEqual(write.mock.calls[0].arguments, ["example"]);
  });
}
