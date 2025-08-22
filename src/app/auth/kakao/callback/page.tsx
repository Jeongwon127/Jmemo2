"use client"

import { useEffect } from "react"
import { initializeApp } from "firebase/app"
import { getDatabase, ref, set } from "firebase/database"

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
  databaseURL: "https://jmemo-9bc0b-default-rtdb.firebaseio.com/",
}

const app = initializeApp(firebaseConfig)
const database = getDatabase(app)

export default function KakaoCallbackPage() {
  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    const code = params.get("code")
    if (!code) {
      window.location.replace("/?kakao=error")
      return
    }
    ;(async () => {
      try {
        const tokenRes = await fetch("https://kauth.kakao.com/oauth/token", {
          method: "POST",
          headers: { "Content-Type": "application/x-www-form-urlencoded;charset=utf-8" },
          body: new URLSearchParams({
            grant_type: "authorization_code",
            client_id: "7a4b5cf4724c7019ab5741e2a9478e11",
            redirect_uri: `${window.location.origin}/auth/kakao/callback`,
            code,
          }),
        })
        const tokenJson = await tokenRes.json()
        const accessToken = tokenJson.access_token

        const res = await fetch("https://kapi.kakao.com/v2/user/me", {
          headers: { Authorization: `Bearer ${accessToken}` },
        })
        const json = await res.json()
        const kakaoId = json.id
        if (!kakaoId) throw new Error("no id")
        const account = json.kakao_account || {}
        const email = account.email || ""
        const profile = {
          name: account.profile?.nickname || "",
          picture: account.profile?.profile_image_url || "",
        }
        const uid = `kakao_${kakaoId}`
        const userData = { email, password: "", createdAt: Date.now(), provider: "kakao", profile }
        await set(ref(database, `users/${uid}`), userData)
        const user = { uid, ...userData }
        localStorage.setItem("jmemo_user", JSON.stringify(user))
        window.location.replace("/")
      } catch (_) {
        window.location.replace("/?kakao=error")
      }
    })()
  }, [])

  return (
    <div className="memo-app flex items-center justify-center p-8">
      <p className="text-sm text-gray-600">카카오 로그인 처리 중...</p>
    </div>
  )
}

