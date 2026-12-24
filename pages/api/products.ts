import type { NextApiRequest, NextApiResponse } from "next";
import { list, save, folder } from "../../lib/store";
import { randomUUID, timingSafeEqual } from "node:crypto";
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { z } from "zod";
import sharp from "sharp";
export const config = { api: { bodyParser: { sizeLimit: "6mb" } } };
const id = z
  .string()
  .trim()
  .regex(/^[A-Za-z0-9_.-]{1,60}$/);
const label = z.string().trim().min(1).max(120),
  field = z.string().trim().max(120);
const product = z.object({
  id,
  ar: label,
  en: label,
  material: field,
  cores: field,
  area: field,
  voltage: field,
  sector: z.number().int().min(1).max(3),
  image: z.string().regex(/^(?:|\/api\/media\/\?file=[a-f0-9-]{36}\.webp)$/),
});
export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse,
) {
  res.setHeader("Cache-Control", "no-store");
  if (req.method === "GET") return res.json({ products: list() });
  const token = process.env.ADMIN_TOKEN;
  if (!token || token.length < 32)
    return res.status(503).json({ error: "إدارة الكتالوج غير مفعّلة" });
  const a = Buffer.from(req.headers.authorization || ""),
    b = Buffer.from("Bearer " + token);
  if (a.length !== b.length || !timingSafeEqual(a, b))
    return res.status(401).json({ error: "رمز الإدارة غير صحيح" });
  if (req.method === "POST" && req.body?.login === true)
    return res.json({ products: list() });
  if (req.method === "DELETE") {
    const code = id.safeParse(req.body?.id);
    if (!code.success) return res.status(400).end();
    const products = list().filter((p) => p.id !== code.data);
    save(products);
    return res.json({ products });
  }
  if (req.method !== "PUT") return res.status(405).end();
  const data = product.safeParse(req.body?.product);
  if (!data.success)
    return res
      .status(400)
      .json({ error: "تحقق من الرمز والاسم باللغتين والحقول" });
  const item = data.data;
  if (req.body.upload) {
    try {
      const bytes = Buffer.from(req.body.upload, "base64");
      if (bytes.length > 4 * 1024 * 1024) throw Error();
      const img = sharp(bytes, { limitInputPixels: 32000000 });
      if (
        !["png", "jpeg", "webp"].includes((await img.metadata()).format || "")
      )
        throw Error();
      const webp = await img
        .rotate()
        .resize(1600, 1600, { fit: "inside", withoutEnlargement: true })
        .webp({ quality: 86 })
        .toBuffer();
      const name = randomUUID() + ".webp";
      mkdirSync(folder, { recursive: true });
      writeFileSync(join(folder, name), webp);
      item.image = "/api/media/?file=" + name;
    } catch {
      return res
        .status(400)
        .json({
          error: "تعذّر حفظ الصورة. استخدم JPG أو PNG أو WebP حتى 4 ميغابايت",
        });
    }
  }
  const rows = list();
  if (req.body.create && rows.some((p) => p.id === item.id))
    return res.status(409).json({ error: "رمز المنتج موجود مسبقاً" });
  const products = [item, ...rows.filter((p) => p.id !== item.id)];
  save(products);
  return res.json({ products });
}
