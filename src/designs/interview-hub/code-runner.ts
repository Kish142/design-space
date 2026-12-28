import type { CodeTest } from "./studio.types";

export type TestResult = { pass: boolean; got: string };

const workerSource = `onmessage = ({ data }) => {
  const show = value => value === undefined ? "undefined" : JSON.stringify(value);
  let fn;
  try { fn = new Function(data.code + "\\nreturn " + data.fn)(); }
  catch (error) { postMessage(data.tests.map(() => ({ pass: false, got: String(error) }))); return; }
  postMessage(data.tests.map(test => {
    try { const got = fn(...structuredClone(test.args)); return { pass: show(got) === show(test.expected), got: show(got) }; }
    catch (error) { return { pass: false, got: String(error) }; }
  }));
};`;

/** Runs the user's code away from the page, and stops it if it never finishes. */
export function runTests(code: string, fn: string, tests: CodeTest[]): Promise<TestResult[]> {
  return new Promise(resolve => {
    const url = URL.createObjectURL(new Blob([workerSource], { type: "text/javascript" }));
    const worker = new Worker(url);
    const finish = (results: TestResult[]) => { window.clearTimeout(timer); worker.terminate(); URL.revokeObjectURL(url); resolve(results); };
    const fail = (got: string) => finish(tests.map(() => ({ pass: false, got })));
    const timer = window.setTimeout(() => fail("Took too long. Check for a loop that never ends."), 2000);
    worker.onmessage = event => finish(event.data as TestResult[]);
    worker.onerror = event => fail(event.message);
    worker.postMessage({ code, fn, tests });
  });
}
