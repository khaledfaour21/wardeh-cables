import type { NextApiRequest, NextApiResponse } from "next";
import { folder } from "../../lib/store";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse,
) {
  const file = req.query.file;
  if (
    req.method !== "GET" ||
    typeof file !== "string" ||
    !/^[a-f0-9-]{36}\.webp$/.test(file)
  )
    return res.status(404).end();
  try {
    const data = await readFile(join(folder, file));
    res.setHeader("Content-Type", "image/webp");
    res.setHeader("Cache-Control", "public,max-age=31536000,immutable");
    res.send(data);
  } catch {
    res.status(404).end();
  }
}
