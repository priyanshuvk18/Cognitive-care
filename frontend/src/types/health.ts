export interface BackendHealthResponse {
  status: string
  groups?: string[]
}

export interface AIHealthResponse {
  status: string
  service: string
  version: string
  environment: string
}
