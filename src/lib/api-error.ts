export class ApiError extends Error {
  status: number

  constructor(status: number, message: string) {
    super(message)
    this.name = "ApiError"
    this.status = status
  }
}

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

export function apiErrorFromResponse(status: number, body: unknown): ApiError {
  const data = isRecord(body) ? body : undefined

  // Forma anidada que devuelve el backend:
  // { ok: false, error: { title, message, code, details } }
  const nestedError = data && isRecord(data.error) ? data.error : undefined
  const message =
    (nestedError && getStringField(nestedError, "message")) ||
    (data && getStringField(data, "message")) ||
    (data && getStringField(data, "error")) ||
    `Request failed with status ${status}`

  return new ApiError(status, message)
}
