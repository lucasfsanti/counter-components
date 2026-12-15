<template>
  <UButton size="xs" variant="outline" icon="ic:round-content-paste" :label="label" @click="paste" />
</template>

<script setup lang="ts">
/**
 * Botão "Colar": lê o texto da área de transferência e o entrega em `paste`,
 * sem a pessoa precisar clicar no campo e colar à mão (no celular, com
 * textos longos como uma lista de deck, é o mais chato).
 *
 * O navegador pode pedir permissão ou não oferecer a leitura (página sem
 * HTTPS, navegador antigo): aí avisa, e a pessoa cola no campo como sempre.
 */
const props = withDefaults(defineProps<{
  label?: string
  /** Dica quando a área de transferência está vazia. */
  emptyHint?: string
}>(), { label: 'Colar', emptyHint: 'Copie o texto e tente de novo.' })
const emit = defineEmits<{ paste: [text: string] }>()
const toast = useToast()

async function paste() {
  let text: string
  try {
    if (!navigator.clipboard?.readText) throw new Error('sem suporte')
    text = await navigator.clipboard.readText()
  }
  catch {
    toast.add({
      title: 'Não foi possível ler a área de transferência',
      description: 'Permita o acesso no navegador ou cole no campo (Ctrl+V, ou toque e segure no celular).',
      color: 'warning',
    })
    return
  }
  if (!text.trim()) {
    toast.add({ title: 'A área de transferência está vazia', description: props.emptyHint, color: 'warning' })
    return
  }
  emit('paste', text)
}
</script>
