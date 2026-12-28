/** @type {import('next').NextConfig} */
const nextConfig = {
  async redirects() {
    return [{ source: '/', destination: '/esraa/index.html', permanent: false }];
  },
};

export default nextConfig;
