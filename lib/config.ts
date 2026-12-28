export const company = {
  phone: "963944620502",
  email: "Info@wardehcables.com",
  origin: "https://www.wardehcables.com",
  instagram:
    "https://www.instagram.com/wardeh.cabels?gwpx=MW5nams3ZGc2M3Vhcg==",
  facebook:
    "https://www.facebook.com/share/1JYJz1SJBb/?mibextid=wwXIfr",
};
export const zeroMedia = {
  name: "Zero Media",
  instagram:
    "https://www.instagram.com/zeromedia.ads.agency?knvt=MXM5amJzeHI1eHZjbw==",
  logoLight: "/images/zero-media-light.webp",
  logoDark: "/images/zero-media-dark.webp",
};
export const sectorShots = [
  "",
  "/images/sectors/residential.webp",
  "/images/sectors/commercial.webp",
  "/images/sectors/industrial.webp",
] as const;
export const preview = process.env.NEXT_PUBLIC_STATIC_PREVIEW === "1";
export const paths = [
  "",
  "products",
  "about",
  "contact",
  "product",
  "inside",
  "documents",
  "quality-guide",
  "product-guide",
  "catalogue",
  "technical-catalogue",
];
export const applications = [
  ["الكل", "All"],
  ["سكني", "Residential"],
  ["تجاري", "Commercial"],
  ["صناعي", "Industrial"],
];
export type Product = {
  id: string;
  ar: string;
  en: string;
  sector: number;
  material: string;
  cores: string;
  area: string;
  voltage: string;
  image: string;
};
export type ViewProps = { en: boolean; page: number };
export function url(en: boolean, page: number) {
  return (en ? "/en/" : "/") + (page ? paths[page] + "/" : "");
}
