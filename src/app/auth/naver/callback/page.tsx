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

export default function NaverCallbackPage() {
  useEffect(() => {
    const hash = window.location.hash.replace(/^#/, "")
    const params = new URLSearchParams(hash)
    const accessToken = params.get("access_token")
    const state = params.get("state")
    const savedState = localStorage.getItem("naver_oauth_state")
    if (!accessToken || !state || state !== savedState) {
      window.location.replace("/?naver=error")
      return
    }
    ;(async () => {
      try {
        const res = await fetch("https://openapi.naver.com/v1/nid/me", {
          headers: { Authorization: `Bearer ${accessToken}` },
        })
        const json = await res.json()
        if (json.resultcode !== "00") throw new Error("profile error")
        const profile = json.response
        const uid = `naver_${profile.id}`
        const email = profile.email ?? ""
        const userData = {
          email,
          password: "",
          createdAt: Date.now(),
          provider: "naver",
          profile: { name: profile.name ?? "", picture: profile.profile_image ?? "" },
        }
        await set(ref(database, `users/${uid}`), userData)
        const user = { uid, ...userData }
        localStorage.setItem("jmemo_user", JSON.stringify(user))
        window.location.replace("/")
      } catch (_) {
        window.location.replace("/?naver=error")
      }
    })()
  }, [])

  return (
    <div className="memo-app flex items-center justify-center p-8">
      <p className="text-sm text-gray-600">네이버 로그인 처리 중...</p>
    </div>
  )
}

