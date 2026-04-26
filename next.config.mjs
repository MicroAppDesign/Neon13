/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: false, // ป้องกัน GunDB รันซ้อน
  
  // ใส่ Object ว่างๆ เพื่อบอก Next.js (Turbopack) ว่าเราตั้งใจใช้ Webpack fallback ด้านล่าง
  // ลดปัญหา Boolean error ใน resolveAlias ทิ้งไปได้เลย
  turbopack: {},

  // เก็บ Webpack ไว้จัดการปัญหาของ Gun.js เวลาโหลดบน Browser
  webpack: (config, { isServer }) => {
    if (!isServer) {
      config.resolve.fallback = {
        ...config.resolve.fallback,
        fs: false,
        ws: false,
        net: false,
        tls: false,
        crypto: false,
      };
    }
    return config;
  },
};

export default nextConfig;
