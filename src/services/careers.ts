import { http } from '@/services/http'

export interface JobApplicationPayload {
  firstName: string
  lastName: string
  age: string
  phone: string
  experience: string
  website: string
  cv: File
}

/** Envía la postulación con el CV (multipart). */
export async function sendJobApplication(payload: JobApplicationPayload) {
  const form = new FormData()
  Object.entries(payload).forEach(([key, value]) => form.append(key, value as string | Blob))
  const { data } = await http.post<{ ok: boolean; message?: string }>('/careers/apply', form, { timeout: 60000 })
  return data
}
