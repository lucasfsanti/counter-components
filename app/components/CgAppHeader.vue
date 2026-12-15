<template>
  <header class="cg-top">
    <div class="cg-top__in">
      <NuxtLink :to="to" class="cg-top__brand" :aria-label="brandLabel">
        <img :src="submarca" alt="Counter Game House">
      </NuxtLink>
      <NuxtLink :to="to" class="cg-top__app">
        <img :src="iconeC" alt="">
        <span><small>{{ kicker }}</small><b>{{ title }}</b></span>
      </NuxtLink>
      <nav class="cg-top__nav">
        <slot name="nav" />
      </nav>
      <div v-if="$slots.actions" class="cg-top__acts">
        <slot name="actions" />
      </div>
    </div>
  </header>
</template>

<script setup lang="ts">
import iconeC from '../assets/img/brand/icone-c.png'
import submarca from '../assets/img/brand/submarca-escura.png'

/**
 * Barra escura do topo dos apps da Counter: submarca, selo do app (ex.:
 * "Magic: The Gathering / Commander"), abas e botões à direita.
 *
 * - `#nav`: links das abas (`<NuxtLink class="on">` na aba atual).
 * - `#actions`: botões redondos de contorno claro (`class="cg-top__btn"`, com
 *   o texto em `<span class="cg-top__label">`, que some no celular).
 *
 * No celular, a primeira linha (selo e botões) sai da tela ao rolar e as abas
 * ficam presas no topo.
 */
withDefaults(defineProps<{
  /** Para onde a marca e o selo levam. */
  to?: string
  /** Linha pequena do selo (o jogo). */
  kicker: string
  /** Nome do app no selo. */
  title: string
  brandLabel?: string
}>(), { to: '/', brandLabel: 'Counter Game House' })
</script>

<!-- Sem scoped: as abas e os botões chegam pelos slots, com o escopo de quem usa. -->
<style>
.cg-top { position: sticky; top: 0; z-index: 30; background: var(--dark); color: var(--branco); }
.cg-top__in { max-width: 1600px; margin: 0 auto; padding: 12px 32px; display: flex; flex-wrap: wrap; align-items: center; gap: 10px 14px; }
.cg-top__brand img { height: 42px; width: auto; display: block; }
.cg-top__app { display: inline-flex; align-items: center; gap: 10px; min-height: 48px; padding: 5px 18px 5px 5px; border-radius: 999px;
  border: 2px solid rgba(255, 255, 255, .25); background: rgba(255, 255, 255, .05); color: var(--branco); }
.cg-top__app:hover { border-color: var(--amarelo); }
.cg-top__app img { width: 34px; height: 34px; }
.cg-top__app small { display: block; font: 600 10px/1 var(--f-sans); letter-spacing: .18em; text-transform: uppercase; color: var(--claro-2); margin-bottom: 4px; }
.cg-top__app b { display: block; font: 400 19px/1 var(--f-display); letter-spacing: .04em; text-transform: uppercase; }
.cg-top__nav { display: flex; flex-wrap: wrap; gap: 2px; }
.cg-top__nav a { display: inline-flex; align-items: center; min-height: 44px; padding: 0 14px; border-radius: 999px; color: var(--branco);
  font: 600 13px/1 var(--f-sans); letter-spacing: .06em; text-transform: uppercase; white-space: nowrap; }
.cg-top__nav a:hover { background: rgba(255, 255, 255, .08); }
.cg-top__nav a.on { background: var(--amarelo); color: var(--dark); }
.cg-top__acts { margin-left: auto; display: flex; align-items: center; gap: 8px; min-width: 0; }
.cg-top__btn { display: inline-flex; align-items: center; gap: 8px; min-width: 0; min-height: 40px; padding: 0 14px; border-radius: 999px;
  border: 2px solid rgba(255, 255, 255, .25); color: var(--branco); font: 600 12px/1 var(--f-sans); letter-spacing: .06em; text-transform: uppercase; white-space: nowrap; cursor: pointer; }
.cg-top__btn:hover { border-color: var(--amarelo); }
.cg-top__btn .iconify { flex-shrink: 0; }
.cg-top__btn.on { border-color: var(--amarelo); }
.cg-top__label { max-width: 180px; overflow: hidden; text-overflow: ellipsis; }
/* Celular: selo + botões (só ícones) na primeira linha; as abas numa segunda linha só delas, sem quebrar. */
@media (max-width: 720px) {
  /* Ao rolar, a primeira linha (padding 8 + selo 44 + gap 8 = 60px) sai da tela e só as abas ficam presas no topo. */
  .cg-top { top: -60px; }
  .cg-top__in { display: grid; grid-template-columns: max-content minmax(0, 1fr); padding: 8px 12px; gap: 8px 10px; }
  .cg-top__brand { display: none; }
  .cg-top__app { min-height: 44px; gap: 8px; padding: 4px 14px 4px 4px; white-space: nowrap; }
  .cg-top__app img { width: 30px; height: 30px; }
  .cg-top__app small { font-size: 9px; letter-spacing: .12em; margin-bottom: 3px; }
  .cg-top__app b { font-size: 17px; }
  /* Só os ícones, em botões redondos. */
  .cg-top__acts { grid-column: 2; grid-row: 1; justify-self: end; gap: 6px; }
  .cg-top__btn { justify-content: center; width: 44px; min-height: 44px; padding: 0; }
  .cg-top__label { display: none; }
  .cg-top__nav { grid-column: 1 / -1; flex-wrap: nowrap; gap: 4px; overflow-x: auto; scrollbar-width: none; }
  .cg-top__nav::-webkit-scrollbar { display: none; }
  .cg-top__nav:empty { display: none; }
  .cg-top__nav a { flex: 1 0 auto; justify-content: center; min-height: 40px; padding: 0 12px; font-size: 12px; letter-spacing: .04em; }
}
@media (max-width: 400px) { .cg-top__nav a { padding: 0 8px; letter-spacing: .02em; } }
@media (max-width: 360px) { .cg-top__app small { display: none; } .cg-top__nav a { font-size: 11px; } }
</style>
