import { expect, test } from "bun:test";
import { Button, Chip, Panel, Prose, type HtmxProps } from "@macavitymadcap/hyper-dank-ui";
import { fragmentOrPage, isHtmxRequest, routeParam } from "@macavitymadcap/hyper-dank-transport";
import {
  createCommandGate,
  renderVerificationReport,
  smokeStaticSite,
} from "@macavitymadcap/hyper-dank-automation";
import { renderMarkdown } from "@macavitymadcap/hyper-dank-automation/content";

test("imports adopted Hyper-Dank UI primitives", () => {
  const hx: HtmxProps = { "hx-get": "/fragments/about", "hx-target": "#info-popover" };
  expect((<Button {...hx}>About</Button>).toString()).toContain("hx-get");
  expect((
    <Panel>
      <Chip>hyper-dank</Chip>
    </Panel>
  ).toString()).toContain("panel");
  expect((
    <Prose>
      <p>Copy</p>
    </Prose>
  ).toString()).toContain("prose");
});

test("imports adopted transport helpers", async () => {
  expect(isHtmxRequest({ "HX-Request": "true" })).toBe(true);
  expect(typeof routeParam).toBe("function");
  expect(typeof fragmentOrPage).toBe("function");
});

test("imports adopted automation helpers", async () => {
  const gate = createCommandGate("check", "Check", "bun", ["--version"], "Bun");
  expect(renderVerificationReport([{ ...gate, status: "not run", stdout: "", stderr: "" }], process.cwd())).toContain("Check");
  expect(renderMarkdown("# Hello")).toContain("<h1");
  expect(typeof smokeStaticSite).toBe("function");
});
