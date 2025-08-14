/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    serverComponentsExternalPackages: ['payload'],
  },
  images: {
    domains: ['localhost'],
  },
}

module.exports = nextConfig
