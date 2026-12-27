import { execFile } from "node:child_process";
import type { IncomingMessage, ServerResponse } from "node:http";
import { fileURLToPath } from "node:url";
export async function extract(
  req: IncomingMessage,
  res: ServerResponse,
  kind: string,
) {
  const chunks: Buffer[] = [];
  let bytes = 0;
  for await (const chunk of req) {
    bytes += chunk.length;
    if (bytes > 12000000) throw Error("File exceeds 12 MB");
    chunks.push(chunk);
  }
  const child = execFile(
    "python3",
    [
      fileURLToPath(new URL("../scripts/coverage.py", import.meta.url)),
      "--stdin",
      kind,
    ],
    { timeout: 30000, maxBuffer: 16000000 },
    (error, out) => {
      if (res.destroyed) return;
      res.writeHead(error ? 422 : 200, {
        "Content-Type": "application/json",
        "Cache-Control": "no-store",
      });
      res.end(error ? "{}" : out);
    },
  );
  res.on("close", () => {
    if (child.exitCode === null) child.kill();
  });
  child.stdin?.on("error", () => {});
  child.stdin?.end(Buffer.concat(chunks));
}
