import axios from "axios"

import { env } from "@/config/env"

type ApiRequestOptions = {
  token: string
  method?: string
  body?: unknown
}

export class ApiError extends Error {
  status: number
  errors?: Record<string, string>

  constructor(
    status: number,
    message: string,
    errors?: Record<string, string>
  ) {
    super(message)
    this.name = "ApiError"
    this.status = status
    this.errors = errors
  }
}

const apiClient = axios.create({
  baseURL: env.apiUrl,
  headers: {
    Accept: "application/json",
  },
})

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value)
}

function getStringField(
  value: Record<string, unknown>,
  field: string
): string | undefined {
  const fieldValue = value[field]
  return typeof fieldValue === "string" ? fieldValue : undefined
}

function getErrorsField(
  value: Record<string, unknown>
): Record<string, string> | undefined {
  const errors = value.errors

  if (!isRecord(errors)) {
    return undefined
  }

  const entries = Object.entries(errors)

  if (!entries.every(([, error]) => typeof error === "string")) {
    return undefined
  }

  return errors as Record<string, string>
}

export async function apiRequest<T>(
  path: string,
  { token, method = "GET", body }: ApiRequestOptions
): Promise<T> {
  try {
    const response = await apiClient.request<T>({
      url: path,
      method,
      headers: {
        Authorization: `Bearer ${token}`,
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

    const data = isRecord(response.data) ? response.data : undefined
    const message =
      (data && getStringField(data, "message")) ||
      (data && getStringField(data, "error")) ||
      `Request failed with status ${response.status}`
    const errors = data ? getErrorsField(data) : undefined

    throw new ApiError(response.status, message, errors)
  }
}
