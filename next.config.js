/** @type {import('next').NextConfig} */
const nextConfig = {
  transpilePackages: ['lunar-javascript'],
  // sweph là mô-đun native, chỉ nạp ở máy chủ.
  serverExternalPackages: ['sweph'],
  // sweph tìm tệp .node lúc chạy nên Next không tự thấy; phải kê ra để Vercel mang theo.
  outputFileTracingIncludes: { '/**': ['./node_modules/sweph/prebuilds/linux-*/**'] },
};

module.exports = nextConfig;
