# @countergamehouse/components

Layer Nuxt com a identidade visual da Counter Game House, a mesma das
[Ligas](https://liga.boltshorts.com/): Roxo Magia com a estampa C, barra Dark,
Amarelo Energia, blocos com borda grossa e sombra sólida; Anton nos títulos,
Jost no texto e Montserrat nos números.

Só visual: nenhuma regra de torneio, dado ou acesso à nuvem (isso fica em
`@countergamehouse/libs`). Veja `docs/ESTUDO-TELAO.md`, seção 7.

## O que traz

| Parte | Arquivo |
|---|---|
| Fontes (via @fontsource, funcionam sem internet), Tailwind + Nuxt UI, cores (`bg-magia`, `text-amarelo`...), tokens (`--magia`, `--borda`...), fundo da página e classes `cg-*` (títulos, blocos, chips, abas, letreiro, tabelas) | `app/assets/css/counter.css` |
| Tema dos componentes do Nuxt UI: botões em pílula, cards, janelas, campos, alertas, abas | `app/app.config.ts` |
| Tema claro único, fontes sem provedor externo, ícones internos do Nuxt UI empacotados | `nuxt.config.ts` |
| Logos e estampas | `app/assets/img/brand/` |
| Componentes comuns (abaixo) | `app/components/`, tipos em `app/types/` |

## Componentes

Entram sozinhos (auto-import do Nuxt) em quem usa o layer, todos com o prefixo `Cg`.
Recebem dados prontos: quem usa resolve as artes, as regras e os textos do jogo.

| Componente | Para quê |
|---|---|
| `CgAppHeader` | Barra escura do topo: submarca, selo do app (`kicker` + `title`), abas (`#nav`) e botões redondos (`#actions`, classe `cg-top__btn`). No celular as abas ficam presas no topo. |
| `CgAppFooter` | Rodapé com "Counter Game House · App vX" (`app`, `version`), `#extra` logo depois da versão, slot padrão para outros `<span>` e o crédito. |
| `CgTicker` | Faixa amarela com texto correndo (`items`, `label`). |
| `CgPager` | Paginação embaixo de blocos e listas (`v-model:page`, `total`, `page-size`, `standalone`). Some se tudo cabe numa página. |
| `CgPasteButton` | Botão "Colar" que lê a área de transferência e emite `paste` (`label`, `empty-hint`). |
| `CgTags` | Tags como etiquetas pequenas ou, com `ghost`, chips sobre o roxo. |
| `CgPlayerName` | Nome com até duas artes ao fundo, o texto de baixo (`sub`) e a faixa na cor de destaque (`accent`, cor ou gradiente CSS). `arts`: `{ key, url, focus }` (foco de `@countergamehouse/libs/arte`). Slots `#tags` (ao lado do nome) e `#end` (à direita). Tamanhos `sm`, `md`, `lg`, `tv`. As classes `pn`, `pn__name`, `pn__nm`, `pn__cmd`, `pn__txt`, `pn--art` são públicas para as páginas ajustarem. |
| `CgStandingsTable` | Classificação em bloco: `columns` (`key`, `label`, `kind`, `width`, `mobileWidth`, `value`), `rows`, linha do corte (`cut-after`), `dim` (drop) e `podium`. Cada coluna aceita um slot com o nome da `key` (`#player="{ row }"`). Slots `#sub`, `#actions` e `#foot`. |
| `CgTvStandings` | Classificação no telão: as linhas dividem a altura da tela; uma coluna (com `#aside` ao lado) ou duas (`split`); `highlight` pinta a linha de amarelo (campeão). Mesmas colunas do `CgStandingsTable`, com `width` para o telão. Numa janela pequena, vira lista com as colunas que têm `mobileWidth`. |
| `CgTvChampion` | Campeão em destaque ao lado do `CgTvStandings`: troféu, nome (slot), números (`stats`) e resumo. |
| `CgTagFilter` | Botão "Tags" com o menu para escolher (qualquer uma / todas, busca) e as escolhidas como chips (`v-model:selected`, `v-model:match-all`, `tags`, `match-label`). Usa as regras de tags do `@countergamehouse/libs`. |
| `CgNoticesModal` | Janela de novidades (`avisos`, `lidas`, `title`, `v-model:open`); emite `read` com os ids marcados. Quem usa decide quando abrir e onde guarda. |
| `CgArtFocusEditor` | Ajuste à mão do foco das artes (arrastar o ponto ou setas); emite `change(key, foco)` ou `undefined` para voltar ao automático. |
| `CgShareImageModal` | Janela para compartilhar uma imagem pronta: prévia, Compartilhar (celular), Copiar e Baixar PNG. Slots `#before` e `#note`. |

```ts
import type { CgArt, CgColumn, CgNotice } from '@countergamehouse/components/app/types'
```

`CgPlayerName`, `CgArtFocusEditor` e `CgTagFilter` usam o `@countergamehouse/libs` (posição das artes e
regras de tags): quem usa esses componentes precisa tê-lo instalado (dependência opcional). Ícones dos
componentes estão em `icon.clientBundle.icons` (o scan do app não olha dentro do `node_modules`):
ícone novo num componente entra nessa lista.

## Como usar

```jsonc
// package.json
"dependencies": {
  "@countergamehouse/components": "git+https://github.com/lucasfsanti/counter-components.git#v0.2.0"
}
```

```ts
// nuxt.config.ts
export default defineNuxtConfig({
  extends: ['@countergamehouse/components'],
  modules: ['@nuxt/ui', '@nuxt/fonts'],
  colorMode: { storageKey: 'meu-app-color-mode' },
})
```

```ts
import iconeC from '@countergamehouse/components/app/assets/img/brand/icone-c.png'
```

No CSS, o mesmo caminho funciona em `url('@countergamehouse/components/app/assets/img/brand/estampa-dark.svg')`.

## Regras

- O app que usa o layer não repete as regras de `app.config.ts`: as listas
  (`compoundVariants`) são somadas e as daqui valem mais. Para mudar um botão,
  mude aqui e publique uma versão nova.
- Em layers, caminhos no `nuxt.config.ts` são absolutos (`aqui('./...')`):
  `~/` apontaria para o app, não para o layer.
- Mudança visível nos apps é versão nova (tag `vX.Y.Z`); cada app atualiza
  quando quiser.

## Versões

A cada merge na `main`, a Action `Release` (`.github/workflows/release.yml`) cria a tag `vX.Y.Z` e a release do
GitHub, com as notas dos PRs. A versão é a do `package.json` quando ela for maior que a última tag; senão, a última
tag com o último número + 1 (ex.: `v0.3.0` → `v0.3.1`). Para uma versão com novidade (número do meio), troque a
`version` do `package.json` no próprio PR. Os apps passam a usar a versão nova trocando o `#vX.Y.Z` no `package.json`.
