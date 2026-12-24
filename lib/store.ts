import {
  existsSync,
  readFileSync,
  mkdirSync,
  writeFileSync,
  renameSync,
} from "node:fs";
import { resolve, join } from "node:path";
import type { Product } from "./config";
import seed from "./catalog.json";
export const folder = resolve(process.env.WARDEH_DATA_DIR || "storage");
const file = join(folder, "catalog.json");
export function list(): Product[] {
  return existsSync(file)
    ? JSON.parse(readFileSync(file, "utf8")).products
    : seed.products;
}
export function save(products: Product[]) {
  mkdirSync(folder, { recursive: true });
  writeFileSync(file + ".tmp", JSON.stringify({ products }, null, 2));
  renameSync(file + ".tmp", file);
}
