import { getToken } from "@clerk/react"
import axios from "axios"

import { env } from "@/config/env"
import { ApiError, apiErrorFromResponse } from "@/lib/api-error"

type ApiRequestOptions = {
  method?: string
  body?: unknown
}

const apiClient = axios.create({
  baseURL: env.apiUrl,
  headers: {
    Accept: "application/json",
  },
})

apiClient.interceptors.request.use(async (config) => {
  const token = await getToken()

  if (!token) {
    throw new ApiError(401, "Missing session token")
  }

  config.headers.Authorization = `Bearer ${token}`

  return config
})

export async function apiRequest<T>(
  path: string,
  { method = "GET", body }: ApiRequestOptions = {}
): Promise<T> {
  try {
    const response = await apiClient.request<T>({
      url: path,
      method,
      headers: {
        ...(body !== undefined ? { "Content-Type": "application/json" } : {}),
      },
      data: body,
    })

    return response.status === 204 ? (undefined as T) : response.data
  } catch (error) {
    if (!axios.isAxiosError(error)) {
      throw error
    }

    const response = error.response

    if (!response) {
      throw new ApiError(0, error.message || "Network Error")
    }

    throw apiErrorFromResponse(response.status, response.data)
  }
}
