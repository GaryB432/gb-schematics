import { format } from "node:path";

import type { ComponentOptions } from "../../types.ts";

import { type LoggingService } from "../../logger.ts";
import { enquote } from "../../validation.ts";
import { simplePascalCase, simpleSnakeCase } from "../shared.ts";

export function createComponentContent(
  options: ComponentOptions,
  destination: string,
  log: LoggingService,
): Record<string, string> {
  const code_lines: string[] = [];
  const test_lines: string[] = [];

  const maybePascalName = options.pascalCaseFiles
    ? simplePascalCase(options.name)
    : options.name;

  const ext = ".svelte";

  const codePath = format({
    dir: destination,
    ext,
    name: maybePascalName,
  });

  const testPath = format({
    dir: destination,
    ext: "ts",
    name: maybePascalName.concat(".svelte.spec"),
  });

  const propParts = options.prop.map((propInfo) => propInfo.split(":"));

  const typedPropsLines = propParts.map((propsInfo: string[]) => {
    const [propName, propType] = propsInfo;
    return `\t${simpleSnakeCase(propName)}: ${propType ?? "unknown"};`;
  });

  const propsShowLines = propParts.map((propsInfo: string[]) => {
    return ["{", simpleSnakeCase(propsInfo[0]), "}"].join("");
  });

  const assignments = propParts.map((propParts: string[]) => {
    let val = enquote(propParts[0]);

    switch (propParts[1]) {
      case "boolean": {
        val = "false";
        break;
      }
      case "number": {
        val = "NaN";
        break;
      }
    }

    return `\t${simpleSnakeCase(propParts[0])}: ${val},`;
  });

  function specimen_declaration(ts = true) {
    return [
      ts ? "const specimen: Props = {" : "const specimen = {",
      ...assignments,
      "}",
    ];
  }

  const propsInterface = [
    "interface Props {",
    ...typedPropsLines,
    "}",
    "",
  ].join("\n");

  const propDeclaration = [
    "let {",
    propParts.map((f) => simpleSnakeCase(f[0])).join(", "),
    " }: Props = $props();",
  ].join(" ");

  switch (options.language) {
    case "js": {
      code_lines.push(...propsShowLines, "console.log('use typescript!');");
      break;
    }
    case "ts": {
      if (propParts.length > 0) {
        code_lines.push(
          '<script lang="ts">',
          "",
          propParts.length > 0 ? propsInterface : "",
          propParts.length > 0 ? propDeclaration : "",
          "",
          "</script>",
        );
      }
      if (options.prop.length > 0) {
        code_lines.push(...["<!-- ", ...specimen_declaration(true), "-->", ""]);
      }
      code_lines.push(
        "<article>",
        ...propsShowLines,
        `${maybePascalName} works`,
        "</article>",
        "",
      );
      code_lines.push(
        "<style>",
        "\tarticle {",
        "\t\tborder: thin solid silver",
        "\t}",
        "</style>",
      );
      test_lines.push(
        "import { page } from 'vitest/browser';",
        "import { describe, expect, it } from 'vitest';",
        "import { render } from 'vitest-browser-svelte';",
        "",
        `import ${maybePascalName} from './${maybePascalName}.svelte';`,
        "",
        `describe('${maybePascalName}', () => {`,
        ...specimen_declaration(false).map((l) => "\t".concat(l)),
        "",
        "\tit('renders some list', async () => {",
        `\t\tvoid render(${maybePascalName}, specimen);`,
        "",
        "\t\tawait expect",
        "\t\t\t.element(page.getByRole('article'))",
        `\t\t\t.toMatchTextContent(/${maybePascalName} works/);`,
        "\t});",
        "});",
      );
      break;
    }
    default: {
      code_lines.push('// log.info("not implemented");');
      log.error("not implemented");
      break;
    }
  }

  return {
    [codePath]: code_lines.join("\n"),
    [testPath]: test_lines.join("\n"),
  };
}
