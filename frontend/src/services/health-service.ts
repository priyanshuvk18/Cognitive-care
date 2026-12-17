import apiClient from '../lib/api-client'
import type { BackendHealthResponse } from '../types/health'

export async function getBackendHealth(): Promise<BackendHealthResponse> {
  const response = await apiClient.get<BackendHealthResponse>(
    '/actuator/health',
  )

  return response.data
}
