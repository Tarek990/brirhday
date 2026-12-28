/** @type {import('next').NextConfig} */
const nextConfig = {
  async rewrites() {
    return [{ source: '/', destination: '/esraa/index.html' }];
  },
};

export default nextConfig;
