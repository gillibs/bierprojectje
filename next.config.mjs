import withPWA from "next-pwa";

const isDev = process.env.NODE_ENV !== "production";

const nextConfig = {
  // experimental options removed as server actions are now stable
  turbopack: {},
};

export default isDev ? nextConfig : withPWA({
  dest: "public",
  disable: isDev,
  register: true,
  skipWaiting: true,
  fallbacks: {
    document: "/offline"
  }
})(nextConfig);

