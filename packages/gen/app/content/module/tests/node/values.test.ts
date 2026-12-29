import { suite, test } from "node:test";

import { log } from "../../../../logger.ts";
import { createValuesContent } from "../../../module/values.ts";

suite("createValuesContent node", () => {
  test("create Values Content ts", (t) => {
    const content = createValuesContent(
      {
        kind: "values",
        language: "ts",
        name: "sut",
        testRunner: "node",
      },
      "/a/b",
      log,
    );
    t.assert.deepEqual(Object.keys(content), [
      "/a/b/sut.ts",
      "/a/b/sut.test.ts",
    ]);

    t.assert.snapshot(
      content["/a/b/sut.ts"].replaceAll("\t", "   ").split("\n"),
    );

    t.assert.snapshot(
      content["/a/b/sut.test.ts"].replaceAll("\t", "   ").split("\n"),
    );
  });

  test("createValuesContent js", (t) => {
    const content = createValuesContent(
      {
        kind: "values",
        language: "js",
        name: "sut",
        testRunner: "node",
      },
      "/a/b",
      log,
    );
    t.assert.deepEqual(Object.keys(content), [
      "/a/b/sut.js",
      "/a/b/sut.test.js",
    ]);

    t.assert.snapshot(
      content["/a/b/sut.js"].replaceAll("\t", "   ").split("\n"),
    );

    t.assert.snapshot(
      content["/a/b/sut.test.js"].replaceAll("\t", "   ").split("\n"),
    );
  });
});
