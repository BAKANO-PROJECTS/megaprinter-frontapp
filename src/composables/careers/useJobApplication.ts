import { reactive, ref } from 'vue'
import { errorMessage } from '@/services/http'
import { sendJobApplication } from '@/services/careers'

export const CV_MAX_BYTES = 4 * 1024 * 1024
const CV_PATTERN = /\.(pdf|doc|docx)$/i

type Field = 'firstName' | 'lastName' | 'age' | 'phone' | 'cv'

/** Estado, validación y envío del formulario de /trabaja-con-nosotros. */
export function useJobApplication() {
  const form = reactive({ firstName: '', lastName: '', age: '', phone: '', experience: '', website: '' })
  const cv = ref<File | null>(null)
  const errors = reactive<Partial<Record<Field, string>>>({})
  const sending = ref(false)
  const sent = ref(false)
  const serverError = ref('')

  const cvError = (file: File | null) => {
    if (!file) return 'Adjunta tu CV para continuar.'
    if (!CV_PATTERN.test(file.name)) return 'Sube tu CV en PDF o Word (.doc, .docx).'
    if (file.size > CV_MAX_BYTES) return 'Tu CV pesa más de 4 MB. Sube un archivo más liviano.'
    return ''
  }

  const setCv = (file: File | null) => {
    cv.value = file
    errors.cv = file ? cvError(file) : ''
  }

  const validate = () => {
    const age = Number(form.age)
    errors.firstName = form.firstName.trim() ? '' : 'Escribe tu nombre.'
    errors.lastName = form.lastName.trim() ? '' : 'Escribe tu apellido.'
    errors.age = Number.isInteger(age) && age >= 16 && age <= 80 ? '' : 'Escribe una edad válida (16 a 80 años).'
    errors.phone = form.phone.replace(/\D/g, '').length >= 7 ? '' : 'Escribe un número de celular válido.'
    errors.cv = cvError(cv.value)
    return !Object.values(errors).some(Boolean)
  }

  const submit = async () => {
    serverError.value = ''
    if (!validate()) {
      const first = (['firstName', 'lastName', 'age', 'phone', 'cv'] as Field[]).find((key) => errors[key])
      document.getElementById(`job-${first}`)?.focus()
      return
    }
    sending.value = true
    try {
      await sendJobApplication({ ...form, cv: cv.value as File })
      sent.value = true
      window.scrollTo({ top: 0, behavior: 'smooth' })
    } catch (error) {
      serverError.value = errorMessage(error, 'No pudimos enviar tu postulación. Inténtalo de nuevo.')
    } finally {
      sending.value = false
    }
  }

  return { form, cv, errors, sending, sent, serverError, setCv, submit }
}
