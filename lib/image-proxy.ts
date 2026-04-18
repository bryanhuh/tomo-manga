export function proxyImg(url: string): string {
  if (!url) return "";
  const encoded = Buffer.from(url).toString("base64");
  return `/api/img?u=${encoded}`;
}
