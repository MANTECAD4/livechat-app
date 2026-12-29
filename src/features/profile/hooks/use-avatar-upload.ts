import { useUser } from "@clerk/react"
import { useEffect, useRef, useState } from "react"

import { validateAvatarFile } from "@/features/profile/utils/avatar"

export type AvatarUploadStatus = "idle" | "uploading" | "removing"

type UseAvatarUploadOptions = {
  onError: (message: string) => void
  onClearError: () => void
}

const UPLOAD_ERROR_MESSAGE =
  "Could not upload your profile picture. Please try again."
const REMOVE_ERROR_MESSAGE =
  "Could not remove your profile picture. Please try again."

export const useAvatarUpload = ({
  onError,
  onClearError,
}: UseAvatarUploadOptions) => {
  const { user } = useUser()
  const [avatarUrl, setAvatarUrl] = useState<string | null>(() =>
    user?.hasImage ? user.imageUrl : null
  )
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)
  const [status, setStatus] = useState<AvatarUploadStatus>("idle")
  const [fileError, setFileError] = useState<string | null>(null)

  const statusRef = useRef<AvatarUploadStatus>("idle")
  const isMountedRef = useRef(true)
  const onErrorRef = useRef(onError)
  const onClearErrorRef = useRef(onClearError)

  useEffect(() => {
    onErrorRef.current = onError
    onClearErrorRef.current = onClearError
  })

  useEffect(() => {
    isMountedRef.current = true

    return () => {
      isMountedRef.current = false
    }
  }, [])

  useEffect(() => {
    return () => {
      if (previewUrl !== null) {
        URL.revokeObjectURL(previewUrl)
      }
    }
  }, [previewUrl])

  const uploadFile = async (file: File) => {
    if (!user) {
      return
    }

    try {
      const image = await user.setProfileImage({ file })

      if (!isMountedRef.current) {
        return
      }

      if (typeof image.publicUrl !== "string") {
        throw new Error("Profile picture upload returned no public URL.")
      }

      setPreviewUrl(null)
      setAvatarUrl(image.publicUrl)
    } catch {
      if (!isMountedRef.current) {
        return
      }

      setPreviewUrl(null)
      onErrorRef.current(UPLOAD_ERROR_MESSAGE)
    } finally {
      if (isMountedRef.current) {
        statusRef.current = "idle"
        setStatus("idle")
      }
    }
  }

  const selectFile = (file: File) => {
    if (statusRef.current !== "idle" || !user) {
      return
    }

    const validationError = validateAvatarFile(file)

    if (validationError) {
      setFileError(validationError)
      return
    }

    setFileError(null)
    onClearErrorRef.current()

    setPreviewUrl(URL.createObjectURL(file))
    statusRef.current = "uploading"
    setStatus("uploading")

    void uploadFile(file)
  }

  const removeProfileImage = async (currentUser: NonNullable<typeof user>) => {
    try {
      await currentUser.setProfileImage({ file: null })

      if (!isMountedRef.current) {
        return
      }

      setAvatarUrl(null)
    } catch {
      if (!isMountedRef.current) {
        return
      }

      onErrorRef.current(REMOVE_ERROR_MESSAGE)
    } finally {
      if (isMountedRef.current) {
        statusRef.current = "idle"
        setStatus("idle")
      }
    }
  }

  const removeAvatar = () => {
    if (statusRef.current !== "idle" || avatarUrl === null || !user) {
      return
    }

    setFileError(null)
    onClearErrorRef.current()
    statusRef.current = "removing"
    setStatus("removing")

    void removeProfileImage(user)
  }

  return {
    avatarUrl,
    previewUrl,
    status,
    fileError,
    selectFile,
    removeAvatar,
  }
}
