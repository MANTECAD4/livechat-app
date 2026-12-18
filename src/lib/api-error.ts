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

export function apiErrorFromResponse(status: number, body: unknown): ApiError {
  const data = isRecord(body) ? body : undefined
  const message =
    (data && getStringField(data, "message")) ||
    (data && getStringField(data, "error")) ||
    `Request failed with status ${status}`
  const errors = data ? getErrorsField(data) : undefined

  return new ApiError(status, message, errors)
}
