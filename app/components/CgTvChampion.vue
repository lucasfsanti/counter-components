<template>
  <p class="cg-kicker tvfinal__kicker">{{ kicker }}</p>
  <div class="cg-block tvchamp">
    <div class="tvchamp__trophy"><UIcon name="ic:round-emoji-events" /></div>
    <slot />
    <dl v-if="stats.length" class="tvchamp__stats" :style="{ '--stats': stats.length }">
      <div v-for="s in stats" :key="s.label"><dt>{{ s.label }}</dt><dd>{{ s.value }}</dd></div>
    </dl>
  </div>
  <p v-if="summary" class="tvfinal__summary">{{ summary }}</p>
</template>

<script setup lang="ts">
/**
 * Campeão em destaque no telão, ao lado do `CgTvStandings` de uma coluna:
 * troféu, o nome (slot, ex.: `CgPlayerName size="lg"`), os números numa faixa
 * amarela e um resumo do torneio embaixo.
 */
withDefaults(defineProps<{
  kicker?: string
  stats?: { label: string; value: string | number }[]
  summary?: string
}>(), { kicker: 'Campeão', stats: () => [], summary: '' })
</script>

<style scoped>
.tvfinal__kicker { color: var(--amarelo); font-size: clamp(13px, 1.1vw, 22px); }
.tvchamp { position: relative; border-color: #000; box-shadow: 0 8px 0 #000; overflow: visible; }
.tvchamp > :deep(.pn) { border-radius: 33px 33px 0 0; overflow: hidden; min-height: clamp(120px, 14vw, 260px); padding: 24px 28px 28px; align-items: flex-end; }
.tvchamp :deep(.pn__name) { font-size: clamp(34px, 4.4vw, 88px); line-height: 1; white-space: normal; }
/* Nome do campeão quebra em linhas em vez de cortar. */
.tvchamp :deep(.pn__nm) { overflow: visible; overflow-wrap: anywhere; }
.tvchamp :deep(.pn__cmd) { font-size: clamp(14px, 1.2vw, 24px); margin-top: 8px; }
.tvchamp :deep(.pn--art .pn__txt) { max-width: 75%; }
.tvchamp__trophy { position: absolute; z-index: 3; top: -28px; right: 28px; width: clamp(56px, 4.6vw, 88px); aspect-ratio: 1; display: grid; place-items: center; border-radius: 50%; background: var(--amarelo); border: 3px solid #000; box-shadow: 0 5px 0 #000; color: var(--dark); }
.tvchamp__trophy :deep(svg), .tvchamp__trophy :deep(span) { width: 56%; height: 56%; }
.tvchamp__stats { display: grid; grid-template-columns: repeat(var(--stats), minmax(0, 1fr)); margin: 0; border-top: 3px solid #000; background: var(--amarelo); border-radius: 0 0 33px 33px; }
.tvchamp__stats > div { padding: 14px 22px 16px; }
.tvchamp__stats > div + div { border-left: 2px solid rgba(0, 0, 0, .25); }
.tvchamp__stats dt { font: 700 clamp(10px, .7vw, 14px)/1 var(--f-num); letter-spacing: .14em; text-transform: uppercase; color: var(--tinta-2); }
.tvchamp__stats dd { margin: 6px 0 0; font: 400 clamp(24px, 2.4vw, 48px)/1 var(--f-display); font-variant-numeric: tabular-nums; }
.tvfinal__summary { margin: 0; font: 600 clamp(13px, 1vw, 20px)/1.2 var(--f-sans); letter-spacing: .14em; text-transform: uppercase; color: var(--claro-2); }
</style>
