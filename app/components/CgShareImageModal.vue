<template>
  <UModal v-model:open="open" :title="title" :description="description" :ui="{ content: 'sm:max-w-2xl' }">
    <template #body>
      <slot name="before" />
      <div class="shot">
        <img v-if="previewUrl" :src="previewUrl" :alt="alt" class="shot__img" :class="{ 'shot__img--busy': generating }">
        <div v-else class="shot__wait">
          <UIcon name="ic:round-hourglass-top" class="size-6 animate-pulse" />
          <span>{{ failed ? 'Não foi possível gerar a imagem.' : 'Gerando a imagem…' }}</span>
        </div>
      </div>
      <p class="shot__note cg-muted">
        <template v-if="canShareFile">Toque em <b>Compartilhar</b> e escolha o WhatsApp.</template>
        <template v-else>No computador: <b>Copiar imagem</b> e cole (Ctrl+V) na conversa do WhatsApp Web, ou baixe o arquivo.</template>
        <slot name="note" />
      </p>
    </template>
    <template #footer>
      <div class="flex w-full flex-wrap justify-end gap-2">
        <UButton variant="outline" icon="ic:round-download" label="Baixar PNG" :disabled="!file" @click="download" />
        <UButton v-if="canCopy" variant="outline" icon="ic:round-content-copy" label="Copiar imagem" :disabled="!file" @click="copy" />
        <UButton v-if="canShareFile" icon="ic:round-share" label="Compartilhar" :disabled="!file" @click="share" />
      </div>
    </template>
  </UModal>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue'

/**
 * Janela para compartilhar uma imagem pronta (resultado, pareamento…): prévia,
 * e os botões Compartilhar (folha do celular, ex.: WhatsApp), Copiar imagem e
 * Baixar PNG, cada um só onde o navegador oferece. Quem usa gera o arquivo;
 * `#before` fica acima da prévia (ex.: opções da imagem) e `#note` completa o
 * aviso embaixo.
 */
const props = withDefaults(defineProps<{
  file: File | null
  /** Endereço da prévia (ex.: `URL.createObjectURL`). */
  previewUrl?: string
  title?: string
  description?: string
  alt?: string
  /** Gerando uma versão nova: a prévia fica apagada. */
  generating?: boolean
  failed?: boolean
  /** Título e texto que acompanham a imagem ao compartilhar. */
  shareTitle?: string
  caption?: string
}>(), {
  previewUrl: '',
  title: 'Compartilhar',
  description: undefined,
  alt: '',
  generating: false,
  failed: false,
  shareTitle: undefined,
  caption: undefined,
})
const open = defineModel<boolean>('open', { default: false })
const toast = useToast()

const canShareFile = ref(false)
const canCopy = ref(false)
onMounted(() => {
  canCopy.value = typeof ClipboardItem !== 'undefined' && !!navigator.clipboard?.write
  try {
    const probe = new File([new Blob()], 'teste.png', { type: 'image/png' })
    canShareFile.value = !!navigator.canShare?.({ files: [probe] })
  }
  catch {
    canShareFile.value = false
  }
})

async function share() {
  if (!props.file) return
  try {
    await navigator.share({ files: [props.file], title: props.shareTitle, text: props.caption })
  }
  catch (e) {
    if ((e as Error).name === 'AbortError') return
    toast.add({ title: 'Não foi possível compartilhar', description: 'Baixe a imagem e envie pelo WhatsApp.', color: 'error' })
  }
}

function download() {
  if (!props.file) return
  const a = document.createElement('a')
  a.href = props.previewUrl || URL.createObjectURL(props.file)
  a.download = props.file.name
  a.click()
}

async function copy() {
  if (!props.file) return
  try {
    await navigator.clipboard.write([new ClipboardItem({ 'image/png': props.file })])
    toast.add({ title: 'Imagem copiada', description: 'Cole na conversa do WhatsApp.', color: 'success' })
  }
  catch {
    toast.add({ title: 'Não foi possível copiar', description: 'Baixe a imagem e envie pelo WhatsApp.', color: 'error' })
  }
}
</script>

<style scoped>
.shot { display: flex; justify-content: center; max-height: 62vh; overflow: auto; border-radius: 16px; background: var(--nevoa); }
.shot__img { display: block; width: 100%; height: auto; transition: opacity .2s; }
.shot__img--busy { opacity: .6; }
.shot__wait { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 10px; min-height: 260px; font: 500 15px/1.4 var(--f-sans); color: var(--tinta-2); }
.shot__note { margin-top: 12px; }
</style>
