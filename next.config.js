/** @type {import('next').NextConfig} */
const nextConfig = {
  transpilePackages: ['lunar-javascript'],
  // sweph là mô-đun native, chỉ nạp ở máy chủ.
  serverExternalPackages: ['sweph'],
};

module.exports = nextConfig;
