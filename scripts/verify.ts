import {
  createCommandGate,
  renderVerificationReport,
  runVerification,
} from "@macavitymadcap/hyper-dank-automation";

const results = await runVerification([
  createCommandGate("typecheck", "TypeScript", "bun", ["run", "typecheck"], "tsc"),
  createCommandGate("test", "Unit and route tests", "bun", ["test"], "Bun"),
  createCommandGate("hyper-dank", "Hyper-Dank compatibility", "bun", ["run", "test:hyper-dank"], "Bun"),
  createCommandGate("validate", "Content validation", "bun", ["run", "validate"], "Blog content"),
  createCommandGate("export", "Static export", "bun", ["run", "export"], "GitHub Pages"),
]);

console.log(renderVerificationReport(results, process.cwd()));

if (results.some((result) => result.status === "fail")) process.exit(1);
