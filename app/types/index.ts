// Tipos dos componentes da Counter. Importe pelo caminho do pacote:
//   import type { CgArt, CgColumn } from '@countergamehouse/components/app/types'
import type { ArtFocus } from '@countergamehouse/libs/arte/focus'

/** Uma arte atrás do nome do jogador (comandante, deck, campeão, personagem…). */
export interface CgArt {
  /** Identifica a arte (troca de arte = outra chave). */
  key: string
  /** Endereço da imagem. Sem ele, a arte não aparece. */
  url?: string
  /** Ponto de interesse (0–1). Padrão: o centro, um pouco acima. */
  focus?: ArtFocus
}

/** Tipo da célula da tabela, que define a fonte e o alinhamento. */
export type CgColumnKind = 'pos' | 'player' | 'text' | 'num' | 'record' | 'big'

/** Coluna da tabela de classificação (`CgStandingsTable`). */
export interface CgColumn<R = unknown> {
  /** Nome do slot da célula (ex.: `#player="{ row }"`) e da coluna. */
  key: string
  /** Título no cabeçalho escuro. */
  label: string
  /** Dica ao passar o mouse no cabeçalho. */
  title?: string
  /** pos: posição grande (vazada no pódio); player: nome com arte; num/record: números; big: pontos grandes à direita. */
  kind?: CgColumnKind
  /** Largura na grade (CSS), ex.: `64px`, `minmax(260px, 1fr)`. */
  width: string
  /** Largura no celular (até 720 px). Sem ela, a coluna some no celular. */
  mobileWidth?: string
  /** Texto da célula quando não há slot. */
  value?: (row: R) => string | number
}

/** Um aviso da janela de novidades (`CgNoticesModal`). */
export interface CgNotice {
  /** Começa pela data do aviso (AAAA-MM-DD…). */
  id: string
  itens: { titulo: string; texto: string }[]
}
