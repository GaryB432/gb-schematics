import { describe, test } from "node:test";

import { log } from "../../logger.ts";
import { createComponentContent } from "./index.ts";

describe("createComponentContent", () => {
  test("ts component declares typed props", (t) => {
    const content = createComponentContent(
      {
        language: "ts",
        name: "my-card",
        prop: ["title:string", "count:number", "done:boolean"],
      },
      "/a/b",
      log,
    );
    t.assert.snapshot(content);
  });

  test("pascalCaseFiles names the file in pascal case", (t) => {
    const content = createComponentContent(
      { language: "ts", name: "my-card", pascalCaseFiles: true, prop: [] },
      "/a/b",
      log,
    );
    t.assert.snapshot(content);
  });

  test("component without props generates no prop", (t) => {
    const content = createComponentContent(
      { language: "ts", name: "card", prop: [] },
      "/a/b",
      log,
    );
    t.assert.snapshot(content);
  });

  test("js component logs a typescript nudge", (t) => {
    const content = createComponentContent(
      { language: "js", name: "card", prop: ["title"] },
      "/a/b",
      log,
    );
    t.assert.snapshot(content);
  });
});
