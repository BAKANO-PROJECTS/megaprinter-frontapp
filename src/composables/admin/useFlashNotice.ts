import { onBeforeUnmount, ref } from 'vue'

/** Aviso breve de éxito que se borra solo (por defecto a los 4 s). */
export const useFlashNotice = (duration = 4000) => {
  const notice = ref('')
  let timer: ReturnType<typeof setTimeout> | undefined

  const flash = (text: string) => {
    notice.value = text
    clearTimeout(timer)
    timer = setTimeout(() => (notice.value = ''), duration)
  }

  onBeforeUnmount(() => clearTimeout(timer))

  return { notice, flash }
}
