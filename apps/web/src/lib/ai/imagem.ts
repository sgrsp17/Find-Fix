import { readFile } from 'node:fs/promises'
import path from 'node:path'

import type { Media } from '../../payload-types'
import type { Imagem } from './fornecedor'

const TIPOS_PERMITIDOS = ['image/jpeg', 'image/png', 'image/webp']
/** Limite do que se envia ao modelo (a app já reduz a fotografia antes de a carregar). */
const TAMANHO_MAXIMO = 4 * 1024 * 1024

export class ImagemInvalidaErro extends Error {}

/**
 * Lê a fotografia a partir do armazenamento: Vercel Blob em produção (URL absoluto)
 * ou a pasta `media/` em local. O servidor lê o ficheiro, a app nunca envia a imagem ao modelo.
 */
export async function lerImagem(media: Media): Promise<Imagem> {
  const { mimeType, filename, url } = media
  if (!mimeType || !TIPOS_PERMITIDOS.includes(mimeType)) {
    throw new ImagemInvalidaErro('A fotografia tem de ser JPEG, PNG ou WebP.')
  }

  let bytes: Buffer
  if (url && /^https:\/\//.test(url)) {
    const resposta = await fetch(url, { signal: AbortSignal.timeout(10_000) })
    if (!resposta.ok) throw new ImagemInvalidaErro('Não foi possível ler a fotografia.')
    bytes = Buffer.from(await resposta.arrayBuffer())
  } else if (filename) {
    // basename impede sair da pasta media/ mesmo que o nome do ficheiro venha adulterado.
    bytes = await readFile(path.join(process.cwd(), 'media', path.basename(filename)))
  } else {
    throw new ImagemInvalidaErro('Não foi possível ler a fotografia.')
  }

  if (bytes.byteLength > TAMANHO_MAXIMO) {
    throw new ImagemInvalidaErro('A fotografia é demasiado grande.')
  }
  return { mimeType, base64: bytes.toString('base64') }
}
