import { useCallback, useEffect, useRef, useState } from "react"

const revokeIfBlob = (url) => {
  if (url && url.startsWith("blob:")) {
    URL.revokeObjectURL(url)
  }
}

const useImagePreview = () => {
  const [previewUrl, setPreviewUrl] = useState("")
  const [file, setFile] = useState(null)
  const lastUrlRef = useRef("")

  useEffect(() => () => {
    revokeIfBlob(lastUrlRef.current)
  }, [])

  const setFromUrl = useCallback((url) => {
    const sanitized = url || ""
    setFile(null)
    setPreviewUrl((current) => {
      if (current !== sanitized) {
        revokeIfBlob(current)
      }
      lastUrlRef.current = sanitized
      return sanitized
    })
  }, [])

  const setFromFile = useCallback((nextFile) => {
    if (!nextFile) return
    setFile(nextFile)
    setPreviewUrl((current) => {
      revokeIfBlob(current)
      const blobUrl = URL.createObjectURL(nextFile)
      lastUrlRef.current = blobUrl
      return blobUrl
    })
  }, [])

  const handleInputChange = useCallback((event) => {
    const nextFile = event.target.files?.[0]
    if (nextFile) {
      setFromFile(nextFile)
    }
  }, [setFromFile])

  const clear = useCallback(() => {
    setFile(null)
    setPreviewUrl((current) => {
      revokeIfBlob(current)
      lastUrlRef.current = ""
      return ""
    })
  }, [])

  return {
    previewUrl,
    file,
    setFromUrl,
    setFromFile,
    handleInputChange,
    clear,
  }
}

export default useImagePreview
