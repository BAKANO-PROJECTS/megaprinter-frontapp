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

export type ApplicationStatus = 'nuevo' | 'revisado' | 'contactado' | 'descartado'

export interface JobApplication {
  id: string
  firstName: string
  lastName: string
  age: number
  phone: string
  position: string
  experience: string
  status: ApplicationStatus
  cvFileName: string
  createdAt: string
}

/** Panel: lista de postulantes y conteo por estado. */
export async function listApplications(params: { status?: string; search?: string } = {}) {
  const { data } = await http.get<{ items: JobApplication[]; counts: Partial<Record<ApplicationStatus, number>> }>('/careers', { params })
  return data
}

export async function updateApplicationStatus(id: string, status: ApplicationStatus) {
  const { data } = await http.patch<{ id: string; status: ApplicationStatus }>(`/careers/${id}`, { status })
  return data
}

export async function getApplicationCvUrl(id: string) {
  const { data } = await http.get<{ url: string }>(`/careers/${id}/cv-url`)
  return data.url
}
