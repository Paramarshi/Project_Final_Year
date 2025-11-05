/** @type {import('next').NextConfig} */
const nextConfig = {
  async rewrites() {
    return [
      {
        source: "/api/recommend",
        destination: "http://127.0.0.1:5000/recommend",
      },
    ];
  },
};

export default nextConfig;
