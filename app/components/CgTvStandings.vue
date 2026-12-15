<template>
  <section class="tvfinal" :class="`tvfinal--${split}`" :style="vars">
    <aside v-if="split === 1 && $slots.aside" class="tvfinal__champ">
      <slot name="aside" />
    </aside>

    <div class="tvfinal__cols">
      <div v-for="(col, c) in parts" :key="c" class="tvcol">
        <div class="cg-block tvst" :class="{ 'tvst--cut-end': cutAtEnd(c) }">
          <div class="tvst__cols">
            <span v-for="h in columns" :key="h.key" :title="h.title" :class="{ 'tvst__desk': !h.mobileWidth }">{{ h.label }}</span>
          </div>
          <ol class="tvst__rows">
            <li
              v-for="(row, i) in col"
              :key="rowKey(row, offset(c) + i)"
              class="tvst__row"
              :class="{ 'tvst__row--hl': highlight?.(row), 'tvst__row--drop': dim?.(row) }"
            >
              <template v-for="h in columns" :key="h.key">
                <slot v-if="h.kind === 'player'" :name="h.key" :row="row" :index="offset(c) + i">{{ h.value?.(row) }}</slot>
                <span
                  v-else
                  :class="[`tvst__${h.kind ?? 'text'}`, { 'tvst__desk': !h.mobileWidth, 'tvst__pos--podium': h.kind === 'pos' && podium?.(row) }]"
                ><slot :name="h.key" :row="row" :index="offset(c) + i">{{ h.value?.(row) }}</slot></span>
              </template>
              <span
                v-if="cutAfter && offset(c) + i + 1 === cutAfter && cutAfter < rows.length && i < col.length - 1"
                class="tvst__cut"
                role="separator"
              >
                <span class="cg-sticker">{{ label }}</span>
              </span>
            </li>
          </ol>
        </div>
        <!-- O corte cai no fim da coluna: a linha é a borda de baixo e o selo fica logo abaixo. -->
        <span v-if="cutAtEnd(c)" class="cg-sticker tvcol__cut" role="separator">{{ label }}</span>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts" generic="R">
import { computed } from 'vue'
import type { CgColumn } from '../types'

/**
 * Classificação para o telão: as linhas dividem a altura da tela e o texto
 * acompanha a altura de cada linha. Em uma coluna, `#aside` (ex.: o
 * `CgTvChampion`) fica ao lado; em duas, a primeira coluna tem a metade de
 * cima. Numa janela pequena vira uma lista só, rolando, com as colunas que
 * têm `mobileWidth`. As colunas são as mesmas do `CgStandingsTable`; `width`
 * aqui é a largura no telão (ex.: `clamp(44px, 3.6vw, 76px)`).
 */
const props = withDefaults(defineProps<{
  rows: R[]
  columns: CgColumn<R>[]
  /** Uma coluna (com o `#aside` ao lado) ou duas. */
  split?: 1 | 2
  rowKey?: (row: R, index: number) => string | number
  /** Linha apagada (ex.: drop). */
  dim?: (row: R) => boolean
  /** Posição vazada (ex.: os 3 primeiros). */
  podium?: (row: R) => boolean
  /** Linha amarela (ex.: o campeão). */
  highlight?: (row: R) => boolean
  /** Linha do corte depois dessa quantidade de linhas. */
  cutAfter?: number
  cutLabel?: string
}>(), {
  split: 1,
  rowKey: (_row: unknown, index: number) => index,
  dim: undefined,
  podium: undefined,
  highlight: undefined,
  cutAfter: undefined,
  cutLabel: undefined,
})

const parts = computed<R[][]>(() => {
  if (props.split === 1) return [props.rows]
  const half = Math.ceil(props.rows.length / 2)
  return [props.rows.slice(0, half), props.rows.slice(half)]
})
const offset = (c: number) => (c === 0 ? 0 : parts.value[0]!.length)
const label = computed(() => props.cutLabel ?? `Top ${props.cutAfter}`)

function cutAtEnd(c: number) {
  const n = props.cutAfter
  const col = parts.value[c]!
  return !!n && col.length > 0 && offset(c) + col.length === n && n < props.rows.length
}

const vars = computed(() => {
  const player = props.columns.findIndex(c => c.kind === 'player')
  const after = props.columns.slice(player + 1).map(c => c.width)
  return {
    '--rows': Math.max(1, parts.value[0]?.length ?? 1),
    '--tv-cols': props.columns.map(c => c.width).join(' '),
    '--tv-cols-m': props.columns.filter(c => c.mobileWidth).map(c => c.mobileWidth).join(' '),
    '--tv-cut-right': after.length ? `calc(${after.join(' + ')} + 64px)` : '64px',
  }
})
</script>

<style scoped>
.tvfinal { min-height: 100%; display: grid; gap: 36px; }
.tvfinal--1 { grid-template-columns: minmax(0, 5fr) minmax(0, 7fr); }
.tvfinal--2 { grid-template-columns: minmax(0, 1fr); }
.tvfinal__champ { display: flex; flex-direction: column; justify-content: center; gap: 18px; min-width: 0; }

.tvfinal__cols { min-height: 0; display: grid; gap: 28px; }
.tvfinal--2 .tvfinal__cols { grid-template-columns: repeat(2, minmax(0, 1fr)); }
.tvst { display: flex; flex-direction: column; border-radius: 24px; border-color: #000; box-shadow: 0 6px 0 #000; }
.tvst__cols, .tvst__row {
  display: grid;
  grid-template-columns: var(--tv-cols);
  align-items: center;
  column-gap: 14px;
  padding: 0 20px;
}
.tvst__cols { flex: none; height: clamp(34px, 2.6vw, 50px); background: var(--dark); color: var(--claro-2); font: 600 clamp(10px, .65vw, 14px)/1 var(--f-sans); letter-spacing: .17em; text-transform: uppercase; }
.tvst__cols span:nth-child(n+3) { text-align: right; }

.tvst__rows { flex: 1; min-height: 0; list-style: none; margin: 0; padding: 0; display: grid; grid-template-rows: repeat(var(--rows), minmax(30px, 1fr)); }
/* Cada linha é um contêiner: o texto acompanha a altura que a linha ganhou. */
.tvst__row { position: relative; container-type: size; min-height: 0; border-bottom: 2px solid var(--lilas); }
.tvst__row:last-child { border-bottom: 0; }
.tvst__row > :deep(.pn) { align-self: stretch; margin: 0 -8px; min-height: 0; padding-top: 0; padding-bottom: 0; }
.tvst__row :deep(.pn__name) { font-size: clamp(12px, min(36cqh, 1.6vw), 34px); }
.tvst__row :deep(.pn--art .pn__txt) { max-width: 80%; }
.tvst__row :deep(.pn__cmd) { font-size: clamp(9px, min(19cqh, .9vw), 18px); }
.tvst__row :deep(.cg-tag) { height: clamp(14px, 30cqh, 24px); font-size: clamp(8px, 14cqh, 12px); }
.tvst__row--hl { background: var(--amarelo); }
.tvst__row--drop { opacity: .5; }

.tvst__pos { font: 400 clamp(18px, min(54cqh, 2.6vw), 52px)/1 var(--f-display); font-variant-numeric: tabular-nums; }
.tvst__pos--podium { color: transparent; -webkit-text-stroke: 2px var(--magia); }
.tvst__row--hl .tvst__pos--podium { -webkit-text-stroke-color: var(--dark); }
.tvst__num, .tvst__record { text-align: right; font: 600 clamp(12px, min(26cqh, 1.05vw), 22px)/1 var(--f-num); font-variant-numeric: tabular-nums; }
.tvst__big { text-align: right; font: 400 clamp(18px, min(56cqh, 2.6vw), 54px)/1 var(--f-display); font-variant-numeric: tabular-nums; }

/* Linha do corte, embaixo da linha do último que entrou */
.tvst__cut { position: absolute; left: 0; right: 0; bottom: -3px; z-index: 2; border-top: 4px solid var(--amarelo); box-shadow: 0 -2px 0 var(--dark), 0 2px 0 var(--dark); pointer-events: none; }
.tvst__cut .cg-sticker { position: absolute; right: var(--tv-cut-right); top: -19px; font-size: clamp(11px, .8vw, 16px); }
.tvcol { position: relative; min-height: 0; display: flex; flex-direction: column; }
/* Não encolhe abaixo do conteúdo: se as linhas não couberem, a página rola em vez de cortar. */
.tvcol > .tvst { flex: 1 0 auto; }
.tvst--cut-end { border-bottom: 7px solid var(--amarelo); box-shadow: 0 3px 0 #000, 0 9px 0 #000; }
.tvcol__cut { position: absolute; z-index: 2; bottom: -22px; right: 24px; font-size: clamp(11px, .8vw, 16px); }

/* Janela pequena (ex.: num canto da tela do organizador): uma lista só, rolando. */
@media (max-width: 860px), (max-height: 560px) {
  .tvfinal { grid-template-columns: minmax(0, 1fr); }
  .tvfinal__champ { display: none; }
  .tvfinal--2 .tvfinal__cols { grid-template-columns: minmax(0, 1fr); gap: 0; }
  .tvst__rows { grid-template-rows: none; grid-auto-rows: 52px; }
  .tvst__desk { display: none; }
  .tvst__cols, .tvst__row { grid-template-columns: var(--tv-cols-m); }
  .tvfinal--2 .tvcol + .tvcol .tvst__cols { display: none; }
  .tvfinal--2 .tvcol:first-child .tvst { border-bottom-left-radius: 0; border-bottom-right-radius: 0; box-shadow: none; }
  .tvfinal--2 .tvcol + .tvcol .tvst { border-top: 0; border-top-left-radius: 0; border-top-right-radius: 0; }
  .tvst__cut .cg-sticker { right: 16px; }
}
</style>
