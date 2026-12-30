/**
 * There is no order or report page yet, so this checks the shared components
 * that will show their text. Repeat it in a browser when those pages exist.
 */
import assert from "node:assert/strict";
import { test } from "node:test";
import { renderToStaticMarkup } from "react-dom/server";
import { Alert } from "@/components/Alert/Alert";
import { Card } from "@/components/Card/Card";
import { Timeline } from "@/components/Timeline/Timeline";
import { HOSTILE_TEXTS } from "../support/hostileText";

for (const text of HOSTILE_TEXTS) {
  const shown = text.replaceAll("<", "&lt;").replaceAll(">", "&gt;");
  const cases = {
    "order number in a Card": <Card>{text}</Card>,
    "webhook error in a Timeline": <Timeline labelledBy="x" steps={[{ time: text, event: text, failed: true }]} />,
    "AI report in an Alert": <Alert>{text}</Alert>,
  };
  for (const [name, element] of Object.entries(cases)) {
    test(`${name} shows ${text} as text`, () => {
      const html = renderToStaticMarkup(element);
      assert.ok(html.includes(shown));
      assert.doesNotMatch(html, /<script|<img/i);
    });
  }
}
