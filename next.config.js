/** @type {import('next').NextConfig} */
const nextConfig = {
  ...(process.env.GITHUB_PAGES === 'true' && { output: 'export', trailingSlash: true }),
  agentRules: false,
  images: {
    unoptimized: process.env.GITHUB_PAGES === 'true',
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'img.openaa.com',
      },
      {
        protocol: 'https',
        hostname: '*.googleusercontent.com',
      },
    ],
  },
}
module.exports = nextConfig
