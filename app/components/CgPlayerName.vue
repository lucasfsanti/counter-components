<template>
  <div
    ref="root"
    class="pn"
    :class="[`pn--${size}`, { 'pn--duo': visibleArts.length > 1, 'pn--art': visibleArts.length > 0 }]"
    :style="rootStyle"
  >
    <div v-if="visibleArts.length" class="pn__art" aria-hidden="true">
      <div
        v-for="(a, i) in visibleArts"
        :key="a.key"
        class="pn__img"
        :style="regionStyle(i)"
      >
        <img
          :src="a.url"
          alt=""
          decoding="async"
          referrerpolicy="no-referrer"
          :style="imgStyle(i)"
          @load="e => onLoad(a.key, e)"
          @error="() => failed.add(a.key)"
        >
      </div>
    </div>
    <div ref="text" class="pn__txt">
      <b class="pn__name"><span class="pn__nm">{{ name ?? '—' }}</span><slot name="tags" /></b>
      <span v-if="sub" class="pn__cmd">{{ sub }}</span>
    </div>
    <div v-if="$slots.end" class="pn__end">
      <slot name="end" />
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, reactive, ref, watch } from 'vue'
import { DEFAULT_FOCUS, layoutArts } from '@countergamehouse/libs/arte/focus'
import type { CgArt } from '../types'

/**
 * Nome do jogador com até duas artes ao fundo (a do comandante, do deck…):
 * - a arte começa 100% transparente, chega a 18% onde o nome termina e a 100% na borda direita;
 * - duas artes dividem o componente no meio, com transição suave;
 * - faixa de baixo na cor de destaque (`accent`, ex.: as cores do deck), ou lilás.
 *
 * Quem usa resolve as artes (Scryfall, outro jogo) e o foco; aqui só se desenha.
 * As classes `pn`, `pn__name`, `pn__nm`, `pn__cmd`, `pn__txt`, `pn--art` e
 * `pn--{size}` são públicas: as páginas ajustam o tamanho por elas.
 */
const props = withDefaults(defineProps<{
  name?: string
  /** Texto embaixo do nome (ex.: o comandante). */
  sub?: string
  arts?: CgArt[]
  /** Fundo da faixa de baixo (cor ou gradiente CSS). Padrão: lilás. */
  accent?: string
  size?: 'sm' | 'md' | 'lg' | 'tv'
}>(), { name: undefined, sub: '', arts: () => [], accent: undefined, size: 'md' })

const root = ref<HTMLElement | null>(null)
const text = ref<HTMLElement | null>(null)
const box = reactive({ width: 0, height: 0, nameEnd: 0 })
const natural = reactive<Record<string, { w: number; h: number }>>({})
const failed = reactive(new Set<string>())

const visibleArts = computed(() => props.arts.filter(a => a.url && !failed.has(a.key)))

const layout = computed(() => {
  const inputs = visibleArts.value.map((a) => {
    const n = natural[a.key]
    return { iw: n?.w ?? 626, ih: n?.h ?? 457, focus: a.focus ?? DEFAULT_FOCUS }
  })
  return layoutArts(inputs, box.width, box.height, box.nameEnd)
})

const rootStyle = computed(() => ({
  '--ci': props.accent,
  '--fs': `${Math.round(box.nameEnd)}px`,
  '--blend': `${layout.value.blend}px`,
}))

const px = (v: number) => `${v.toFixed(1)}px`
function regionStyle(i: number) {
  const r = layout.value.regions[i]
  return r ? { left: px(r.left), width: px(r.width) } : { left: '0', width: '100%' }
}
function imgStyle(i: number) {
  const img = layout.value.regions[i]?.img
  return img ? { left: px(img.left), top: px(img.top), width: px(img.width), height: px(img.height) } : { visibility: 'hidden' as const }
}

function onLoad(key: string, e: Event) {
  const img = e.target as HTMLImageElement
  natural[key] = { w: img.naturalWidth, h: img.naturalHeight }
}

function measure() {
  const el = root.value
  if (!el || !text.value) return
  box.width = el.clientWidth
  box.height = el.clientHeight
  box.nameEnd = text.value.getBoundingClientRect().right - el.getBoundingClientRect().left - el.clientLeft + 8
}

let observer: ResizeObserver | undefined
onMounted(() => {
  measure()
  observer = new ResizeObserver(measure)
  if (root.value) observer.observe(root.value)
  if (text.value) observer.observe(text.value)
  // A fonte de título pode carregar depois e mudar a largura do nome.
  document.fonts?.ready.then(measure)
})
onBeforeUnmount(() => observer?.disconnect())
watch(() => [props.name, props.sub], () => nextTick(measure))
</script>
<style scoped>
.pn {
  position: relative;
  flex: 1;
  min-width: 0;
  display: flex;
  align-items: center;
  gap: 12px;
  min-height: 64px;
  padding: 10px 14px 12px 16px;
  overflow: hidden;
  isolation: isolate;
  color: var(--dark);
}
.pn::after {
  content: '';
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  height: 3px;
  background: var(--ci, var(--lilas));
  z-index: 1;
}
.pn__art {
  position: absolute;
  inset: 0;
  z-index: -1;
  pointer-events: none;
  -webkit-mask-image: linear-gradient(90deg, transparent 0, rgba(0, 0, 0, .18) var(--fs, 40%), #000 100%);
  mask-image: linear-gradient(90deg, transparent 0, rgba(0, 0, 0, .18) var(--fs, 40%), #000 100%);
}
.pn__img { position: absolute; top: 0; bottom: 0; overflow: hidden; }
.pn__img img { position: absolute; max-width: none; display: block; }
.pn--duo .pn__img:last-child {
  -webkit-mask-image: linear-gradient(90deg, transparent 0, #000 var(--blend));
  mask-image: linear-gradient(90deg, transparent 0, #000 var(--blend));
}
.pn__txt { min-width: 0; flex: 0 1 auto; max-width: 100%; }
/* Com arte, o texto ocupa no máximo ~60% para a arte sempre aparecer à direita. */
.pn--art .pn__txt { max-width: 60%; }
.pn__name {
  display: flex;
  align-items: center;
  gap: 8px;
  font: 400 22px/1.05 var(--f-display);
  letter-spacing: .03em;
  text-transform: uppercase;
  white-space: nowrap;
  min-width: 0;
}
.pn__nm { min-width: 0; overflow: hidden; text-overflow: ellipsis; }
.pn__cmd {
  display: block;
  margin-top: 4px;
  font: 500 14px/1.2 var(--f-sans);
  color: var(--tinta-2);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.pn__end { margin-left: auto; padding-left: 12px; flex: none; display: flex; align-items: center; gap: 8px; }

.pn--sm { min-height: 52px; padding: 6px 12px 8px; }
.pn--sm .pn__name { font-size: 18px; }
.pn--sm .pn__cmd { font-size: 12px; margin-top: 2px; }
.pn--lg { min-height: 96px; }
.pn--lg .pn__name { font-size: 34px; }
.pn--lg .pn__cmd { font-size: 16px; }
.pn--tv { min-height: 0; padding: 6px 12px 8px; }
.pn--tv .pn__name { font-size: clamp(16px, 1.45vw, 30px); }
.pn--tv .pn__cmd { font-size: clamp(11px, .8vw, 16px); margin-top: 2px; }
</style>
