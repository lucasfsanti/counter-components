<template>
  <footer class="cg-foot">
    <div class="cg-foot__in">
      <span><b>Counter Game House</b> · {{ app }} v{{ version }}<slot name="extra" /></span>
      <slot />
      <span>
        desenvolvido por
        <a href="https://lucasfsanti.dev" target="_blank" rel="noopener">Lucas Santiago</a>
        · <a :href="github" target="_blank" rel="noopener">GitHub</a>
      </span>
    </div>
  </footer>
</template>

<script setup lang="ts">
/**
 * Rodapé escuro com o crédito. `#extra` entra logo depois da versão (ex.:
 * " · Novidades"); o slot padrão, entre a versão e o crédito, recebe outros
 * `<span>` (ex.: as fontes dos dados). Links e `.cg-foot__link` (botão com
 * cara de link) ficam sublinhados.
 */
withDefaults(defineProps<{
  /** Nome do app (ex.: "Commander", "Time Walk"). */
  app: string
  version: string
  /** Link do GitHub no crédito. */
  github?: string
}>(), { github: 'https://github.com/lucasfsanti' })
</script>

<!-- Sem scoped: o conteúdo dos slots tem o escopo de quem usa. -->
<style>
.cg-foot { background: var(--dark); color: var(--claro-2); border-top: 3px solid #000; }
.cg-foot__in { max-width: 1360px; margin: 0 auto; padding: 18px 32px; display: flex; flex-wrap: wrap; justify-content: space-between; gap: 8px 24px; font: 500 13px/1.4 var(--f-sans); }
.cg-foot b { color: var(--branco); font-weight: 600; }
.cg-foot a { color: var(--branco); text-decoration: underline; text-underline-offset: 2px; }
.cg-foot a:hover { color: var(--amarelo); }
.cg-foot__link { color: var(--branco); text-decoration: underline; text-underline-offset: 2px; cursor: pointer; }
.cg-foot__link:hover { color: var(--amarelo); }
</style>
