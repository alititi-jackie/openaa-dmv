/** @type {import('next').NextConfig} */
// 生产部署 = GitHub Pages 静态导出：.github/workflows/pages.yml 构建时设 GITHUB_PAGES=true 走 output: 'export'。
// 本站不走 Vercel；仓库曾有 vercel.json，已删除，勿再据此判断部署方式。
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
