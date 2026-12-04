import { withPayload } from '@payloadcms/next/withPayload'
import type { NextConfig } from 'next'
import path from 'path'
import { fileURLToPath } from 'url'

const __filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(__filename)

const nextConfig: NextConfig = {
  // Impede o next dev de reescrever o AGENTS.md
  agentRules: false,
  images: {
    localPatterns: [
      {
        pathname: '/api/media/file/**',
      },
      // Logótipo do website corporativo (apps/web/public/marca)
      {
        pathname: '/marca/**',
      },
      // Capturas reais da app usadas no website (apps/web/public/capturas)
      {
        pathname: '/capturas/**',
      },
    ],
  },
  // O website passou a ser uma página só: as páginas antigas levam à secção correspondente.
  async redirects() {
    return [
      { source: '/profissionais', destination: '/#profissionais', permanent: true },
      { source: '/investidores', destination: '/#investidores', permanent: true },
      { source: '/sobre', destination: '/#sobre', permanent: true },
      { source: '/demo', destination: '/#video', permanent: true },
      { source: '/styleguide', destination: '/', permanent: true },
    ]
  },
  webpack: (webpackConfig) => {
    webpackConfig.resolve.extensionAlias = {
      '.cjs': ['.cts', '.cjs'],
      '.js': ['.ts', '.tsx', '.js', '.jsx'],
      '.mjs': ['.mts', '.mjs'],
    }

    return webpackConfig
  },
  turbopack: {
    // Num monorepo o Next.js fica hoisted na raiz do repositório
    root: path.resolve(dirname, '../..'),
  },
}

export default withPayload(nextConfig, { devBundleServerPackages: false })
