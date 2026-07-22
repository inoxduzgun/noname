import type { NextConfig } from "next";

/**
 * DEMO YAPILANDIRMASI (demo dalı)
 * GitHub Pages için statik dışa aktarma: https://inoxduzgun.github.io/noname/
 */
const nextConfig: NextConfig = {
  output: "export",
  basePath: "/noname",
  trailingSlash: true,
  images: {
    // Not: unoptimized:true özel loader'ı devre dışı bırakır; bu yüzden
    // yalnızca loader kullanıyoruz (statik export için yeterli).
    loader: "custom",
    loaderFile: "./demo-image-loader.ts",
  },
};

export default nextConfig;
