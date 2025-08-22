"use client"

import React from "react"
import Link from "next/link"

export default function SettingsPage() {
  return (
    <div className="container mx-auto px-4 py-6">
      <div className="clean-card p-6">
        <div className="flex items-center justify-between mb-4">
          <h1 className="text-xl font-semibold">설정</h1>
          <Link href="/" className="text-sm text-blue-600 underline">돌아가기</Link>
        </div>
        <div className="space-y-4 text-sm text-gray-600 dark:text-gray-300">
          <p>개인정보 수정, 환경 설정 등은 추후 여기에서 관리됩니다.</p>
        </div>
      </div>
    </div>
  )
}

