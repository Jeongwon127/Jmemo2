"use client"

import { useEffect } from "react"

import { useState } from "react"

export const encryptMemo = (content: string): string => {
  try {
    return btoa(unescape(encodeURIComponent(content)))
  } catch (error) {
    console.error("Encryption error:", error)
    return content
  }
}

export const decryptMemo = (encryptedContent: string): string => {
  try {
    return decodeURIComponent(escape(atob(encryptedContent)))
  } catch (error) {
    console.error("Decryption error:", error)
    return encryptedContent
  }
}

// Real-time decryption hook for continuous decoding
export const useRealTimeDecryption = (encryptedContent: string) => {
  const [decryptedContent, setDecryptedContent] = useState("")

  useEffect(() => {
    const interval = setInterval(() => {
      const decrypted = decryptMemo(encryptedContent)
      setDecryptedContent(decrypted)
    }, 100) // 0.1초마다 복호화

    return () => clearInterval(interval)
  }, [encryptedContent])

  return decryptedContent
}
