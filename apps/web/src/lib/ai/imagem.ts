import type { PayloadRequest } from 'payload'

import type { Media } from '../../payload-types'
import type { Imagem } from './fornecedor'

const TIPOS_PERMITIDOS = ['image/jpeg', 'image/png', 'image/webp']
/** Limite do que se envia ao modelo (a app já reduz a fotografia antes de a carregar). */
const TAMANHO_MAXIMO = 4 * 1024 * 1024

export class ImagemInvalidaErro extends Error {}

/**
 * Lê a fotografia pela rota de ficheiros da própria API (`/api/media/file/...`), com a sessão do
 * cliente. O Payload guarda um URL relativo e é o armazenamento configurado (Vercel Blob em
 * produção, pasta `media/` em local) que sabe onde está o ficheiro: na Vercel não existe no disco.
 * O servidor lê o ficheiro, a app nunca envia a imagem ao modelo.
 */
export async function lerImagem(media: Media, req: PayloadRequest): Promise<Imagem> {
  const { mimeType, url } = media
  if (!mimeType || !TIPOS_PERMITIDOS.includes(mimeType)) {
    throw new ImagemInvalidaErro('A fotografia tem de ser JPEG, PNG ou WebP.')
  }
  if (!url || !req.url) throw new ImagemInvalidaErro('Não foi possível ler a fotografia.')

  const endereco = new URL(url, req.url)
  const autorizacao = req.headers.get('authorization')
  // A sessão do cliente só segue para a própria API, nunca para um endereço externo.
  const mesmaOrigem = endereco.origin === new URL(req.url).origin
  const resposta = await fetch(endereco, {
    headers: mesmaOrigem && autorizacao ? { Authorization: autorizacao } : undefined,
    signal: AbortSignal.timeout(10_000),
  }).catch(() => null)
  if (!resposta?.ok) throw new ImagemInvalidaErro('Não foi possível ler a fotografia.')
  const bytes = Buffer.from(await resposta.arrayBuffer())

  if (bytes.byteLength > TAMANHO_MAXIMO) {
    throw new ImagemInvalidaErro('A fotografia é demasiado grande.')
  }
  return { mimeType, base64: bytes.toString('base64') }
}
