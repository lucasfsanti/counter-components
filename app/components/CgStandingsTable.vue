<template>
  <section class="cg-block cg-st" :style="gridVars">
    <div class="cg-block__head">
      <div>
        <h2 class="cg-h2">{{ title }}</h2>
        <p v-if="$slots.sub" class="cg-muted cg-st__sub"><slot name="sub" /></p>
      </div>
      <slot name="actions" />
    </div>

    <div class="cg-st__scroll">
      <div class="cg-st__cols" role="row">
        <span v-for="c in columns" :key="c.key" :title="c.title" :class="{ 'cg-st__desk': !c.mobileWidth, 'cg-st__right': c.kind === 'big' }">{{ c.label }}</span>
      </div>
      <p v-if="!rows.length" class="cg-block__body cg-muted">{{ empty }}</p>
      <template v-for="(row, i) in rows" :key="rowKey(row, i)">
        <div class="cg-st__row" :class="{ 'cg-st__row--dim': dim?.(row) }" role="row">
          <template v-for="c in columns" :key="c.key">
            <div v-if="c.kind === 'player'" class="cg-st__player" :class="{ 'cg-st__desk': !c.mobileWidth }">
              <slot :name="c.key" :row="row" :index="i">{{ c.value?.(row) }}</slot>
            </div>
            <span
              v-else
              :class="[`cg-st__${c.kind ?? 'text'}`, { 'cg-st__desk': !c.mobileWidth, 'cg-st__pos--podium': c.kind === 'pos' && podium?.(row) }]"
            ><slot :name="c.key" :row="row" :index="i">{{ c.value?.(row) }}</slot></span>
          </template>
        </div>
        <div v-if="cutAfter && i + 1 === cutAfter && cutAfter < rows.length" class="cg-st__cut" role="separator">
          <span class="cg-sticker">{{ cutLabel ?? `Top ${cutAfter}` }}</span>
        </div>
      </template>
    </div>

    <p v-if="$slots.foot" class="cg-block__foot"><slot name="foot" /></p>
  </section>
</template>

<script setup lang="ts" generic="R">
import { computed } from 'vue'
import type { CgColumn } from '../types'

/**
 * Tabela de classificação em bloco: cabeçalho escuro, uma linha por jogador,
 * linha amarela do corte (top N) e versão de celular só com as colunas que
 * têm `mobileWidth`. As regras (pontos, desempates) ficam em quem usa: aqui
 * entram as colunas e as linhas prontas. Cada coluna aceita um slot com o
 * nome da `key` (ex.: `#player="{ row }"` com o `CgPlayerName`).
 */
const props = withDefaults(defineProps<{
  rows: R[]
  columns: CgColumn<R>[]
  title?: string
  /** Chave de cada linha (padrão: a posição). */
  rowKey?: (row: R, index: number) => string | number
  /** Linha apagada (ex.: drop). */
  dim?: (row: R) => boolean
  /** Posição em destaque (vazada), ex.: os 3 primeiros. */
  podium?: (row: R) => boolean
  /** Linha do corte depois dessa quantidade de linhas (ex.: 8 para o top 8). */
  cutAfter?: number
  /** Texto do selo do corte. Padrão: "Top N". */
  cutLabel?: string
  /** Distância do selo do corte até a direita. */
  cutRight?: string
  /** Texto quando não há linhas. */
  empty?: string
  /** Largura mínima no computador (rola de lado se faltar espaço). */
  minWidth?: string
}>(), {
  title: 'Classificação',
  rowKey: (_row: unknown, index: number) => index,
  dim: undefined,
  podium: undefined,
  cutAfter: undefined,
  cutLabel: undefined,
  cutRight: '120px',
  empty: 'Ninguém inscrito ainda.',
  minWidth: '680px',
})

const gridVars = computed(() => ({
  '--cg-st-cols': props.columns.map(c => c.width).join(' '),
  '--cg-st-cols-m': props.columns.filter(c => c.mobileWidth).map(c => c.mobileWidth).join(' '),
  '--cg-st-min': props.minWidth,
  '--cg-st-cut-right': props.cutRight,
}))
</script>

<style scoped>
.cg-st__sub { margin-top: 6px; }
.cg-st__scroll { overflow-x: auto; }
.cg-st__cols, .cg-st__row { display: grid; grid-template-columns: var(--cg-st-cols); align-items: center; column-gap: 16px; padding: 0 24px; min-width: var(--cg-st-min); }
.cg-st__cols { height: 46px; background: var(--dark); color: var(--claro-2); font: 600 12px/1 var(--f-sans); letter-spacing: .17em; text-transform: uppercase; }
.cg-st__right { text-align: right; }
.cg-st__row { min-height: 76px; border-bottom: 2px solid var(--lilas); }
.cg-st__player { align-self: stretch; display: flex; min-width: 0; margin: 0 -8px; }
.cg-st__row--dim { opacity: .5; }
.cg-st__pos { font: 400 34px/1 var(--f-display); font-variant-numeric: tabular-nums; }
.cg-st__pos--podium { color: transparent; -webkit-text-stroke: 2px var(--magia); }
.cg-st__record { font: 600 16px/1 var(--f-num); font-variant-numeric: tabular-nums; }
.cg-st__num { font: 600 15px/1 var(--f-num); font-variant-numeric: tabular-nums; }
.cg-st__big { font: 400 38px/1 var(--f-display); text-align: right; font-variant-numeric: tabular-nums; }
.cg-st__cut { position: relative; height: 0; min-width: var(--cg-st-min); border-top: 4px solid var(--amarelo); box-shadow: 0 -2px 0 var(--dark), 0 2px 0 var(--dark); z-index: 2; }
.cg-st__cut .cg-sticker { position: absolute; right: var(--cg-st-cut-right); top: -19px; }
@media (max-width: 720px) {
  .cg-st__cols, .cg-st__row, .cg-st__cut { min-width: 0; }
  .cg-st__cols, .cg-st__row { grid-template-columns: var(--cg-st-cols-m); column-gap: 10px; padding: 0 14px; }
  .cg-st__desk { display: none; }
  .cg-st__pos { font-size: 26px; }
  .cg-st__big { font-size: 30px; }
  .cg-st__cut .cg-sticker { right: 16px; }
}
</style>
