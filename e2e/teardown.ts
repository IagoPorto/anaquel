import fs from "node:fs";

/** Removes the run's placeholder library. */
export default function teardown() {
  const dir = process.env.ANAQUEL_E2E_DIR;
  if (dir) fs.rmSync(dir, { recursive: true, force: true });
}
