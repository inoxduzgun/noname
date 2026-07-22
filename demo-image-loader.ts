/**
 * Demo (GitHub Pages) görsel yükleyicisi:
 * next/image, string src'lere basePath'i otomatik eklemediği için
 * /noname önekini burada ekliyoruz.
 */
export default function demoImageLoader({ src }: { src: string }) {
  if (src.startsWith("http")) return src;
  return `/noname${src}`;
}
