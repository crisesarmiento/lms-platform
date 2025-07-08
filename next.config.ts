import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "coursesenselms-bucket.fly.storage.tigris.dev",
        port: "",
      },
    ],
  },
  allowedDevOrigins: ["http://localhost:3000", "http://127.0.0.1:3000", "https://a704-2803-9800-b887-82ee-1c55-bce4-db96-121f.ngrok-free.app"],
};

export default nextConfig;
