import { setupManifest } from '@start9labs/start-sdk'
import { long, short } from './i18n'

export const manifest = setupManifest({
  id: 'inventree',
  title: 'InvenTree',
  license: 'MIT',
  packageRepo: 'https://github.com/sovsender/inventree-startos',
  upstreamRepo: 'https://github.com/inventree/InvenTree',
  marketingUrl: 'https://inventree.org',
  donationUrl: null,
  description: { short, long },
  volumes: ['main', 'db', 'venv', 'startos'],
  images: {
    inventree: {
      source: { dockerTag: 'inventree/inventree:1.7.5' },
      arch: ['x86_64', 'aarch64'],
    },
    postgres: {
      source: { dockerTag: 'postgres:17.11' },
      arch: ['x86_64', 'aarch64'],
    },
    redis: {
      source: { dockerTag: 'redis:7.4-alpine' },
      arch: ['x86_64', 'aarch64'],
    },
    caddy: {
      source: { dockerTag: 'caddy:2.11.9-alpine' },
      arch: ['x86_64', 'aarch64'],
    },
  },
})
