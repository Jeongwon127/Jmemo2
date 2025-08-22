"use client"
import { useState, useEffect, useContext } from "react"
import type React from "react"

import {
  PenTool,
  Mail,
  Lock,
  Eye,
  EyeOff,
  Sun,
  Moon,
  Plus,
  Search,
  Heart,
  FolderPlus,
  Tag,
  Bold,
  Italic,
  Underline,
  Settings,
  List,
  ListOrdered,
  Link,
  Table,
  AlignLeft,
  AlignCenter,
  AlignRight,
  Highlighter,
  Quote,
  Code,
  Strikethrough,
} from "lucide-react"
import { ThemeContext } from "./ClientLayout"
import { initializeApp } from "firebase/app"
import { getDatabase, ref, set, push, remove, onValue, get } from "firebase/database"
import Script from "next/script"

const styles = `
  * {
    font-family: 'Noto Sans KR', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
  }
  
  .memo-app {
    background: #f8fafc;
    min-height: 100vh;
  }
  
  .dark .memo-app {
    background: #0f172a;
  }
  
  .clean-card {
    background: #ffffff;
    border: 1px solid #e2e8f0;
    border-radius: 8px;
    box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
    transition: all 0.2s ease;
  }
  
  .dark .clean-card {
    background: #1e293b;
    border: 1px solid #334155;
  }
  
  .clean-card:hover {
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
    border-color: #3b82f6;
  }
  
  .memo-card {
    background: #ffffff;
    border-radius: 6px;
    border: 1px solid #e2e8f0;
    transition: all 0.2s ease;
    cursor: pointer;
  }
  
  .dark .memo-card {
    background: #1e293b;
    border: 1px solid #334155;
  }
  
  .memo-card:hover {
    transform: translateY(-1px);
    box-shadow: 0 4px 12px rgba(59, 130, 246, 0.15);
    border-color: #3b82f6;
  }
  
  .primary-button {
    background: #3b82f6;
    color: white;
    border-radius: 6px;
    border: none;
    transition: all 0.2s ease;
  }
  
  .primary-button:hover {
    background: #2563eb;
    transform: translateY(-1px);
  }
  
  .outline-button {
    background: transparent;
    border: 1px solid #e2e8f0;
    border-radius: 6px;
    transition: all 0.2s ease;
  }
  
  .outline-button:hover {
    background: #f1f5f9;
    border-color: #3b82f6;
  }
  
  .dark .outline-button {
    border-color: #334155;
  }
  
  .dark .outline-button:hover {
    background: #334155;
  }
  
  .input-field {
    background: #ffffff;
    border: 1px solid #e2e8f0;
    border-radius: 6px;
    transition: all 0.2s ease;
  }
  
  .dark .input-field {
    background: #1e293b;
    border-color: #334155;
  }
  
  .input-field:focus {
    border-color: #3b82f6;
    box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
  }
  
  .toolbar {
    background: #f8fafc;
    border: 1px solid #e2e8f0;
    border-radius: 6px;
    padding: 12px;
    margin-bottom: 12px;
    display: flex;
    flex-wrap: wrap;
    gap: 4px;
  }
  
  .dark .toolbar {
    background: #334155;
    border-color: #475569;
  }
  
  .toolbar-button {
    background: transparent;
    border: none;
    border-radius: 4px;
    padding: 8px;
    transition: all 0.2s ease;
    color: #64748b;
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
  }
  
  .toolbar-button:hover {
    background: #e2e8f0;
    color: #3b82f6;
  }
  
  .dark .toolbar-button:hover {
    background: #475569;
  }
  
  .toolbar-button.active {
    background: #dbeafe;
    color: #3b82f6;
  }
  
  .dark .toolbar-button.active {
    background: #1e40af;
    color: #ffffff;
  }
  
  .toolbar-divider {
    width: 1px;
    height: 24px;
    background: #e2e8f0;
    margin: 0 4px;
  }
  
  .dark .toolbar-divider {
    background: #475569;
  }
  
  .rich-editor {
    background: #ffffff;
    border: 1px solid #e2e8f0;
    border-radius: 6px;
    transition: all 0.2s ease;
    min-height: 400px;
    padding: 16px;
    font-size: 16px;
    line-height: 1.6;
    color: #1f2937;
  }
  
  .dark .rich-editor {
    background: #1e293b;
    border-color: #334155;
    color: #f1f5f9;
  }
  
  .rich-editor:focus {
    outline: none;
    border-color: #3b82f6;
    box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
  }
  
  .rich-editor h1, .rich-editor h2, .rich-editor h3 {
    font-weight: bold;
    margin: 16px 0 8px 0;
  }
  
  .rich-editor h1 { font-size: 2em; }
  .rich-editor h2 { font-size: 1.5em; }
  .rich-editor h3 { font-size: 1.25em; }
  
  .rich-editor p {
    margin: 8px 0;
  }
  
  .rich-editor ul, .rich-editor ol {
    margin: 8px 0;
    padding-left: 24px;
  }
  
  .rich-editor blockquote {
    border-left: 4px solid #3b82f6;
    padding-left: 16px;
    margin: 16px 0;
    font-style: italic;
    color: #6b7280;
  }
  
  .rich-editor table {
    border-collapse: collapse;
    width: 100%;
    margin: 16px 0;
  }
  
  .rich-editor table, .rich-editor th, .rich-editor td {
    border: 1px solid #e2e8f0;
  }
  
  .dark .rich-editor table, .dark .rich-editor th, .dark .rich-editor td {
    border-color: #475569;
  }
  
  .rich-editor th, .rich-editor td {
    padding: 8px 12px;
    text-align: left;
  }
  
  .rich-editor th {
    background: #f8fafc;
    font-weight: bold;
  }
  
  .dark .rich-editor th {
    background: #334155;
  }
  
  .rich-editor code {
    background: #f1f5f9;
    padding: 2px 4px;
    border-radius: 3px;
    font-family: 'Courier New', monospace;
    font-size: 0.9em;
  }
  
  .dark .rich-editor code {
    background: #374151;
  }
  
  .header-blur {
    background: rgba(248, 250, 252, 0.8);
    backdrop-filter: blur(12px);
    border-bottom: 1px solid #e2e8f0;
  }
  
  .dark .header-blur {
    background: rgba(15, 23, 42, 0.8);
    border-bottom-color: #334155;
  }
`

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

const encryptText = (text: string): string => {
  return btoa(unescape(encodeURIComponent(text)))
}

const decryptText = (encryptedText: string): string => {
  try {
    return decodeURIComponent(escape(atob(encryptedText)))
  } catch {
    return encryptedText
  }
}

interface Memo {
  id: string
  title: string
  content: string
  createdAt: number
  updatedAt: number
  favorite: boolean
  tags: string[]
}

interface User {
  uid: string
  email: string
  password: string
  createdAt: number
}

const Button = ({
  children,
  onClick,
  type = "button",
  variant = "default",
  size = "default",
  className = "",
  ...props
}: {
  children: React.ReactNode
  onClick?: React.MouseEventHandler<HTMLButtonElement>
  type?: "button" | "submit" | "reset"
  variant?: "default" | "outline" | "ghost" | "link"
  size?: "default" | "sm" | "icon"
  className?: string
  [key: string]: unknown
}) => {
  const baseClasses =
    "inline-flex items-center justify-center text-sm font-medium transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 disabled:pointer-events-none disabled:opacity-50"
  const variants: Record<"default" | "outline" | "ghost" | "link", string> = {
    default: "primary-button text-white hover:scale-[1.02]",
    outline: "outline-button hover:text-blue-600",
    ghost: "hover:bg-gray-100 dark:hover:bg-gray-800 rounded-md",
    link: "text-blue-600 underline-offset-4 hover:underline",
  }
  const sizes: Record<"default" | "sm" | "icon", string> = {
    default: "h-10 px-4 py-2",
    sm: "h-8 rounded-md px-3",
    icon: "h-10 w-10",
  }

  return (
    <button
      type={type}
      onClick={onClick}
      className={`${baseClasses} ${variants[variant]} ${sizes[size]} ${className}`}
      {...props}
    >
      {children}
    </button>
  )
}

interface CardProps {
  children: React.ReactNode
  className?: string
  [key: string]: unknown
}

const Card = ({ children, className = "", ...props }: CardProps) => (
  <div className={`clean-card p-0 ${className}`} {...props}>
    {children}
  </div>
)

const CardHeader = ({ children, className = "", ...props }: CardProps) => (
  <div className={`flex flex-col space-y-1.5 p-6 ${className}`} {...props}>
    {children}
  </div>
)

const CardTitle = ({ children, className = "", ...props }: CardProps) => (
  <h3 className={`text-2xl font-semibold leading-none tracking-tight ${className}`} {...props}>
    {children}
  </h3>
)

const CardDescription = ({ children, className = "", ...props }: CardProps) => (
  <p className={`text-sm text-muted-foreground ${className}`} {...props}>
    {children}
  </p>
)

const CardContent = ({ children, className = "", ...props }: CardProps) => (
  <div className={`p-6 pt-0 ${className}`} {...props}>
    {children}
  </div>
)

const Input = ({ className = "", type = "text", ...props }: any) => (
  <input
    type={type}
    className={`input-field flex h-10 w-full px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-gray-500 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50 transition-all duration-200 ${className}`}
    {...props}
  />
)

const Label = ({ children, className = "", ...props }: any) => (
  <label
    className={`text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 ${className}`}
    {...props}
  >
    {children}
  </label>
)

function ThemeToggle() {
  const { theme, setTheme } = useContext(ThemeContext)
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  if (!mounted) {
    return null
  }

  return (
    <Button variant="outline" size="icon" onClick={() => setTheme(theme === "light" ? "dark" : "light")}>
      <Sun className="h-[1.2rem] w-[1.2rem] rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
      <Moon className="absolute h-[1.2rem] w-[1.2rem] rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
      <span className="sr-only">Toggle theme</span>
    </Button>
  )
}

export default function HomePage() {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)
  const [isLogin, setIsLogin] = useState(true)
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState("")
  const GOOGLE_CLIENT_ID =
    "1021359673034-27a166hg559smnvbad67ov0j2ovraj52.apps.googleusercontent.com"
  const KAKAO_JS_KEY = "7a4b5cf4724c7019ab5741e2a9478e11"

  const [memos, setMemos] = useState<Memo[]>([])
  const [currentMemo, setCurrentMemo] = useState<Memo | null>(null)
  const [isEditing, setIsEditing] = useState(false)
  const [searchTerm, setSearchTerm] = useState("")
  const [newMemoTitle, setNewMemoTitle] = useState("")
  const [newMemoContent, setNewMemoContent] = useState("")
  const [newMemoCategory, setNewMemoCategory] = useState("")
  const [newMemoFolder, setNewMemoFolder] = useState("")
  const [showSearch, setShowSearch] = useState(false)
  const [categoryFilter, setCategoryFilter] = useState<string>("")
  const [folderFilter, setFolderFilter] = useState<string>("")
  const [sortKey, setSortKey] = useState<string>("updatedAtDesc")
  const [showCreateFolder, setShowCreateFolder] = useState(false)
  const [showCreateCategory, setShowCreateCategory] = useState(false)
  const [folders, setFolders] = useState<string[]>(["기본"])
  const [categories, setCategories] = useState<string[]>(["개인"])

  useEffect(() => {
    const memoCategories = Array.from(new Set(memos.map((m: any) => m.category).filter(Boolean))) as string[]
    const memoFolders = Array.from(new Set(memos.map((m: any) => m.folder).filter(Boolean))) as string[]
    if (memoCategories.length) {
      setCategories((prev) => Array.from(new Set([...prev, ...memoCategories])))
    }
    if (memoFolders.length) {
      setFolders((prev) => Array.from(new Set([...prev, ...memoFolders])))
    }
  }, [memos])

  const [editorRef, setEditorRef] = useState<HTMLDivElement | null>(null)
  const [currentFormat, setCurrentFormat] = useState({
    bold: false,
    italic: false,
    underline: false,
    strikethrough: false,
    fontSize: 16,
    textColor: "#000000",
    backgroundColor: "#ffffff",
    textAlign: "left",
  })

  useEffect(() => {
    const storedUser = localStorage.getItem("jmemo_user")
    if (storedUser) {
      const userData = JSON.parse(storedUser)
      setUser(userData)
      loadMemos(userData.uid)
    }
    setLoading(false)
  }, [])

  // Kakao SDK init (for safety; authorize는 리다이렉트 방식)
  useEffect(() => {
    if (typeof window !== "undefined" && (window as any).Kakao && !(window as any).Kakao.isInitialized()) {
      ;(window as any).Kakao.init(KAKAO_JS_KEY)
    }
  }, [])

  const handleGoogleLogin = () => {
    const google = (window as any).google
    if (!google?.accounts?.oauth2) return
    const client = google.accounts.oauth2.initTokenClient({
      client_id: GOOGLE_CLIENT_ID,
      scope: "openid email profile",
      callback: async (tokenResponse: { access_token: string }) => {
        try {
          const res = await fetch("https://www.googleapis.com/oauth2/v3/userinfo", {
            headers: { Authorization: `Bearer ${tokenResponse.access_token}` },
          })
          const info = await res.json()
          const uid = `google_${info.sub}`
          const userData = {
            email: info.email ?? "",
            password: "",
            createdAt: Date.now(),
            provider: "google",
            profile: { name: info.name ?? "", picture: info.picture ?? "" },
          }
          await set(ref(database, `users/${uid}`), userData)
          const user = { uid, ...userData }
          setUser(user as any)
          localStorage.setItem("jmemo_user", JSON.stringify(user))
          loadMemos(uid)
        } catch (e) {
          setError("구글 로그인에 실패했습니다.")
        }
      },
    })
    client.requestAccessToken()
  }

const handleKakaoLogin = () => {
  const Kakao = (window as any).Kakao
  const redirectUri = `${window.location.origin}/auth/kakao/callback`
  
  // SDK가 없는 경우 직접 URL로 이동
  if (!Kakao) {
    const authorizeUrl = `https://kauth.kakao.com/oauth/authorize?response_type=code&client_id=${KAKAO_JS_KEY}&redirect_uri=${encodeURIComponent(redirectUri)}`
    window.location.href = authorizeUrl
    return
  }

  // SDK가 있는 경우
  if (!Kakao.isInitialized()) {
    Kakao.init(KAKAO_JS_KEY)
  }
  
  Kakao.Auth.authorize({
    redirectUri: redirectUri,
    responseType: 'code' // token에서 code로 변경
  })
}

  useEffect(() => {
    if (user && memos.length > 0) {
      const interval = setInterval(() => {
        setMemos((prevMemos) =>
          prevMemos.map((memo) => ({
            ...memo,
            title: decryptText(memo.title),
            content: decryptText(memo.content),
          })),
        )
      }, 100)
      return () => clearInterval(interval)
    }
  }, [user, memos.length])

  const loadMemos = async (userId: string) => {
    const memosRef = ref(database, `memos/${userId}`)
    onValue(memosRef, (snapshot) => {
      const data = snapshot.val()
      if (data) {
        const memosList = Object.entries(data).map(([id, memo]: [string, any]) => ({
          id,
          ...memo,
          title: decryptText(memo.title),
          content: decryptText(memo.content),
        }))
        setMemos(memosList.sort((a, b) => b.updatedAt - a.updatedAt))
      }
    })
  }

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")

    try {
      if (isLogin) {
        const usersRef = ref(database, "users")
        const snapshot = await get(usersRef)
        const users = snapshot.val()

        if (users) {
          const userEntry = Object.entries(users).find(
            ([_, userData]: [string, any]) => userData.email === email && userData.password === encryptText(password),
          )

          if (userEntry) {
            const [uid, userData] = userEntry
            const user = { uid, ...(userData as any) }
            setUser(user)
            localStorage.setItem("jmemo_user", JSON.stringify(user))
            loadMemos(uid)
          } else {
            setError("이메일 또는 비밀번호가 올바르지 않습니다.")
          }
        } else {
          setError("등록된 사용자가 없습니다.")
        }
      } else {
        const usersRef = ref(database, "users")
        const snapshot = await get(usersRef)
        const users = snapshot.val()

        if (users) {
          const emailExists = Object.values(users).some((userData: any) => userData.email === email)
          if (emailExists) {
            setError("이미 등록된 이메일입니다.")
            return
          }
        }

        const newUserRef = push(usersRef)
        const uid = newUserRef.key!
        const userData = {
          email,
          password: encryptText(password),
          createdAt: Date.now(),
        }

        await set(newUserRef, userData)

        const user = { uid, ...userData }
        setUser(user)
        localStorage.setItem("jmemo_user", JSON.stringify(user))
        loadMemos(uid)
      }
    } catch (error: any) {
      setError("오류가 발생했습니다: " + error.message)
    }
  }

  const handleLogout = () => {
    setUser(null)
    localStorage.removeItem("jmemo_user")
    setMemos([])
  }

  const saveMemo = async () => {
    if (!user || !newMemoTitle.trim()) return

    const memoData = {
      title: encryptText(newMemoTitle),
      content: encryptText(newMemoContent),
      createdAt: Date.now(),
      updatedAt: Date.now(),
      favorite: false,
      tags: [],
      category: newMemoCategory || "",
      folder: newMemoFolder || "",
    }

    if (currentMemo) {
      await set(ref(database, `memos/${user.uid}/${currentMemo.id}`), {
        ...memoData,
        createdAt: currentMemo.createdAt,
      })
    } else {
      await push(ref(database, `memos/${user.uid}`), memoData)
    }

    setNewMemoTitle("")
    setNewMemoContent("")
    setNewMemoCategory("")
    setNewMemoFolder("")
    setCurrentMemo(null)
    setIsEditing(false)
  }

  const deleteMemo = async (memoId: string) => {
    if (!user) return
    await remove(ref(database, `memos/${user.uid}/${memoId}`))
  }

  const editMemo = (memo: Memo) => {
    setCurrentMemo(memo)
    setNewMemoTitle(memo.title)
    setNewMemoContent(memo.content)
    setIsEditing(true)
  }

  const filteredMemos = memos
    .filter(
      (memo) =>
        (memo.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
          memo.content.toLowerCase().includes(searchTerm.toLowerCase())) &&
        (!categoryFilter || (memo as any).category === categoryFilter) &&
        (!folderFilter || (memo as any).folder === folderFilter),
    )
    .sort((a, b) => {
      switch (sortKey) {
        case "nameAsc":
          return a.title.localeCompare(b.title, "ko")
        case "nameDesc":
          return b.title.localeCompare(a.title, "ko")
        case "createdAtAsc":
          return a.createdAt - b.createdAt
        case "createdAtDesc":
          return b.createdAt - a.createdAt
        case "updatedAtAsc":
          return a.updatedAt - b.updatedAt
        case "updatedAtDesc":
        default:
          return b.updatedAt - a.updatedAt
      }
    })

  const execCommand = (command: string, value?: string) => {
    if (editorRef) {
      editorRef.focus()
      document.execCommand(command, false, value)
      updateFormatState()
    }
  }

  const updateFormatState = () => {
    if (!editorRef) return

    setCurrentFormat({
      bold: document.queryCommandState("bold"),
      italic: document.queryCommandState("italic"),
      underline: document.queryCommandState("underline"),
      strikethrough: document.queryCommandState("strikeThrough"),
      fontSize: Number.parseInt(document.queryCommandValue("fontSize")) || 16,
      textColor: document.queryCommandValue("foreColor") || "#000000",
      backgroundColor: document.queryCommandValue("backColor") || "#ffffff",
      textAlign: document.queryCommandValue("justifyLeft")
        ? "left"
        : document.queryCommandValue("justifyCenter")
          ? "center"
          : document.queryCommandValue("justifyRight")
            ? "right"
            : "left",
    })
  }

  const insertTable = () => {
    const rows = prompt("행 수를 입력하세요:", "3")
    const cols = prompt("열 수를 입력하세요:", "3")

    if (rows && cols) {
      const rowCount = Number.parseInt(rows)
      const colCount = Number.parseInt(cols)

      let tableHTML = "<table><tbody>"
      for (let i = 0; i < rowCount; i++) {
        tableHTML += "<tr>"
        for (let j = 0; j < colCount; j++) {
          tableHTML += i === 0 ? "<th>헤더</th>" : "<td>내용</td>"
        }
        tableHTML += "</tr>"
      }
      tableHTML += "</tbody></table><p><br></p>"

      execCommand("insertHTML", tableHTML)
    }
  }

  const insertLink = () => {
    const url = prompt("링크 URL을 입력하세요:", "https://")
    const text = prompt("링크 텍스트를 입력하세요:", "링크")

    if (url && text) {
      execCommand("insertHTML", `<a href="${url}" target="_blank">${text}</a>`)
    }
  }

  const GoogleLogo = () => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" className="h-4 w-4 mr-2">
      <path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.6 32.6 29.3 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3 0 5.7 1.1 7.8 3l5.7-5.7C33.7 6.1 29.1 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20c10.4 0 19-7.5 19-20 0-1.3-.1-2.7-.4-3.5z"/>
      <path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.6 16.1 18.9 12 24 12c3 0 5.7 1.1 7.8 3l5.7-5.7C33.7 6.1 29.1 4 24 4 16.1 4 9.2 8.5 6.3 14.7z"/>
      <path fill="#4CAF50" d="M24 44c5.2 0 9.9-1.7 13.5-4.7l-6.2-5.1C29.2 35.2 26.8 36 24 36c-5.2 0-9.6-3.4-11.2-8.1l-6.5 5C9.1 39.6 16 44 24 44z"/>
      <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-1.3 3.8-4.9 8-11.3 8-5.2 0-9.6-3.4-11.2-8.1l-6.5 5C9.1 39.6 16 44 24 44c10.4 0 19-7.5 19-20 0-1.3-.1-2.7-.4-3.5z"/>
    </svg>
  )

  const KakaoLogo = () => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" className="h-4 w-4 mr-2">
      <rect x="4" y="8" width="40" height="28" rx="8" fill="#FEE500" />
      <circle cx="24" cy="22" r="9" fill="#3C1E1E" />
      <rect x="20" y="28" width="8" height="6" rx="2" fill="#3C1E1E" />
    </svg>
  )

  const NaverLogo = () => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" className="h-4 w-4 mr-2">
      <rect x="4" y="8" width="40" height="32" rx="6" fill="#03C75A" />
      <path fill="#fff" d="M18 15h6l6 8V15h6v18h-6l-6-8v8h-6z" />
    </svg>
  )

  const handleEditorInput = (e: React.FormEvent<HTMLDivElement>) => {
    const content = e.currentTarget.innerHTML
    setNewMemoContent(content)
    updateFormatState()
  }

  const handleEditorKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    // Handle keyboard shortcuts
    if (e.ctrlKey || e.metaKey) {
      switch (e.key) {
        case "b":
          e.preventDefault()
          execCommand("bold")
          break
        case "i":
          e.preventDefault()
          execCommand("italic")
          break
        case "u":
          e.preventDefault()
          execCommand("underline")
          break
      }
    }
  }

  if (loading) {
    return (
      <div className="memo-app flex items-center justify-center">
        <Script src="https://accounts.google.com/gsi/client" strategy="afterInteractive" />
        <Script
          src="https://t1.kakaocdn.net/kakao_js_sdk/2.7.2/kakao.min.js"
          integrity="sha384-TiCUE00JfQQbZSgE7GAfT4oQ2nYdGcYH0B48G2xk5c2Z3iSKZwQ+0c8hUaW0iIAV"
          crossOrigin="anonymous"
          strategy="afterInteractive"
        />
        <style dangerouslySetInnerHTML={{ __html: styles }} />
        <div className="text-center">
          <PenTool className="h-16 w-16 text-primary mx-auto mb-6 animate-pulse" />
          <p className="text-muted-foreground text-lg">로딩 중...</p>
        </div>
      </div>
    )
  }

  if (!user) {
    return (
      <div className="memo-app flex items-center justify-center p-4">
        <Script src="https://accounts.google.com/gsi/client" strategy="afterInteractive" />
        <Script
          src="https://t1.kakaocdn.net/kakao_js_sdk/2.7.2/kakao.min.js"
          integrity="sha384-TiCUE00JfQQbZSgE7GAfT4oQ2nYdGcYH0B48G2xk5c2Z3iSKZwQ+0c8hUaW0iIAV"
          crossOrigin="anonymous"
          strategy="beforeInteractive"
        />
        <style dangerouslySetInnerHTML={{ __html: styles }} />
        <Card className="w-full max-w-md">
          <CardHeader className="text-center">
            <div className="flex items-center justify-center space-x-3 mb-6">
              <PenTool className="h-8 w-8 text-blue-600" />
              <h1 className="text-2xl font-bold text-gray-900 dark:text-white">JMEMO</h1>
            </div>
            <CardTitle className="text-xl">{isLogin ? "로그인" : "회원가입"}</CardTitle>
            <CardDescription className="text-base text-gray-600 dark:text-gray-400">
              {isLogin ? "계정에 로그인하세요" : "새 계정을 만들고 첫 메모를 시작하세요."}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleAuth} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="email" className="text-sm font-medium">
                  이메일
                </Label>
                <div className="relative">
                  <Mail className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                  <Input
                    id="email"
                    type="email"
                    placeholder="이메일을 입력하세요"
                    value={email}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => setEmail(e.target.value)}
                    className="pl-10"
                    required
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="password" className="text-sm font-medium">
                  비밀번호
                </Label>
                <div className="relative">
                  <Lock className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                  <Input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    placeholder="비밀번호를 입력하세요"
                    value={password}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => setPassword(e.target.value)}
                    className="pl-10 pr-10"
                    required
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="absolute right-1 top-1 h-8 px-2"
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </Button>
                </div>
              </div>
              {error && <p className="text-sm text-red-600 bg-red-50 dark:bg-red-900/20 p-3 rounded-md">{error}</p>}
              <Button type="submit" className="w-full">
                {isLogin ? "로그인" : "회원가입"}
              </Button>
            </form>
            <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-2">
              <Button type="button" variant="outline" onClick={handleGoogleLogin} className="w-full">
                <GoogleLogo /> 구글 로그인
              </Button>
              <Button type="button" variant="outline" onClick={handleKakaoLogin} className="w-full" style={{ background: "#FEE500" }}>
                <KakaoLogo /> 카카오 로그인
              </Button>
            </div>
            <div className="mt-4 text-center">
              <Button variant="link" onClick={() => setIsLogin(!isLogin)} className="text-sm">
                {isLogin ? "계정이 없으신가요? 회원가입" : "이미 계정이 있으신가요? 로그인"}
              </Button>
            </div>
          </CardContent>
        </Card>
        <div className="absolute top-4 right-4">
          <ThemeToggle />
        </div>
      </div>
    )
  }

  return (
    <div className="memo-app">
      <style dangerouslySetInnerHTML={{ __html: styles }} />
      {showSearch && (
        <div className="fixed inset-0 z-50 flex items-start justify-center p-4 bg-black/40" onClick={() => setShowSearch(false)}>
          <div className="w-full max-w-xl mt-20 clean-card p-4" onClick={(e: React.MouseEvent<HTMLDivElement>) => e.stopPropagation()}>
            <div className="relative mb-3">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
              <Input
                autoFocus
                placeholder="메모 검색..."
                value={searchTerm}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setSearchTerm(e.target.value)}
                className="w-full pl-9 h-11"
              />
            </div>
            <div className="max-h-80 overflow-y-auto">
              {filteredMemos.map((memo) => (
                <button
                  key={memo.id}
                  className="w-full text-left p-3 rounded hover:bg-gray-100 dark:hover:bg-gray-800"
                  onClick={() => {
                    setShowSearch(false)
                    editMemo(memo)
                  }}
                >
                  <div className="font-medium text-gray-900 dark:text-white mb-1">{memo.title}</div>
                  <div className="text-sm text-gray-600 dark:text-gray-400 truncate">{memo.content}</div>
                </button>
              ))}
              {filteredMemos.length === 0 && (
                <div className="text-center text-sm text-gray-500 py-6">검색 결과가 없습니다.</div>
              )}
            </div>
          </div>
        </div>
      )}
      {showCreateFolder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40" onClick={() => setShowCreateFolder(false)}>
          <div className="w-full max-w-sm clean-card p-4" onClick={(e: React.MouseEvent<HTMLDivElement>) => e.stopPropagation()}>
            <h3 className="text-base font-semibold mb-2">새 폴더 만들기</h3>
            <div className="flex gap-2">
              <Input id="new-folder-name" placeholder="폴더 이름 (예: 기본)" className="flex-1" />
              <Button
                onClick={() => {
                  const input = document.getElementById("new-folder-name") as HTMLInputElement | null
                  const name = (input?.value || "").trim()
                  if (!name) return
                  setFolders((prev) => Array.from(new Set([...prev, name])))
                  setFolderFilter(name)
                  setShowCreateFolder(false)
                }}
              >
                생성
              </Button>
            </div>
          </div>
        </div>
      )}
      {showCreateCategory && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40" onClick={() => setShowCreateCategory(false)}>
          <div className="w-full max-w-sm clean-card p-4" onClick={(e: React.MouseEvent<HTMLDivElement>) => e.stopPropagation()}>
            <h3 className="text-base font-semibold mb-2">새 카테고리 만들기</h3>
            <div className="flex gap-2">
              <Input id="new-category-name" placeholder="카테고리 (예: 개인)" className="flex-1" />
              <Button
                onClick={() => {
                  const input = document.getElementById("new-category-name") as HTMLInputElement | null
                  const name = (input?.value || "").trim()
                  if (!name) return
                  setCategories((prev) => Array.from(new Set([...prev, name])))
                  setCategoryFilter(name)
                  setShowCreateCategory(false)
                }}
              >
                생성
              </Button>
            </div>
          </div>
        </div>
      )}
      <header className="header-blur sticky top-0 z-50">
        <div className="container mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <PenTool className="h-7 w-7 text-blue-600" />
            <h1 className="text-xl font-bold text-gray-900 dark:text-white">JMEMO</h1>
          </div>
          <div className="flex items-center space-x-3">
            <div className="relative">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
              <Input
                placeholder="메모 검색..."
                value={searchTerm}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setSearchTerm(e.target.value)}
                className="w-64 pl-9 h-9"
              />
            </div>
            <Button variant="outline" size="icon">
              <Settings className="h-4 w-4" />
            </Button>
            <ThemeToggle />
            <Button variant="outline" onClick={handleLogout} size="sm">
              로그아웃
            </Button>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-6">
        <div className="grid lg:grid-cols-3 gap-6">
          {/* Memo List */}
          <div className="lg:col-span-1">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white">메모 목록</h2>
              <div className="flex items-center gap-2">
                <Button
                onClick={() => {
                  setIsEditing(true)
                  setCurrentMemo(null)
                  setNewMemoTitle("")
                  setNewMemoContent("")
                  setNewMemoCategory(newMemoCategory || (categoryFilter || "개인"))
                  setNewMemoFolder(newMemoFolder || (folderFilter || "기본"))
                }}
                size="sm"
              >
                <Plus className="h-4 w-4 mr-1" />새 메모
                </Button>
                <Button
                  variant="outline"
                  size="icon"
                  onClick={() => setShowCreateFolder(true)}
                  title="새 폴더"
                >
                  <FolderPlus className="h-4 w-4" />
                </Button>
                <Button
                  variant="outline"
                  size="icon"
                  onClick={() => setShowCreateCategory(true)}
                  title="새 카테고리"
                >
                  <Tag className="h-4 w-4" />
                </Button>
              </div>
            </div>
            <div className="grid grid-cols-1 gap-2 mb-3">
              <select value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)} className="input-field h-9 px-2">
                <option value="">전체 카테고리</option>
                {[...new Set([...categories, ...memos.map((m: any) => m.category).filter(Boolean)])].map((c) => (
                  <option key={String(c)} value={String(c)}>{String(c)}</option>
                ))}
              </select>
              <div className="flex gap-2">
                <select value={folderFilter} onChange={(e) => setFolderFilter(e.target.value)} className="input-field h-9 px-2 flex-1">
                  <option value="">전체 폴더</option>
                  {[...new Set([...folders, ...memos.map((m: any) => m.folder).filter(Boolean)])].map((f) => (
                    <option key={String(f)} value={String(f)}>{String(f)}</option>
                  ))}
                </select>
                <select value={sortKey} onChange={(e) => setSortKey(e.target.value)} className="input-field h-9 px-2">
                  <option value="updatedAtDesc">최신순</option>
                  <option value="updatedAtAsc">오래된순</option>
                  <option value="nameAsc">이름순(ㄱ-ㅎ)</option>
                  <option value="nameDesc">이름역순(ㅎ-ㄱ)</option>
                  <option value="createdAtDesc">생성일 최신</option>
                  <option value="createdAtAsc">생성일 오래된</option>
                </select>
              </div>
            </div>
            <div className="space-y-3 max-h-[calc(100vh-200px)] overflow-y-auto">
              {filteredMemos.map((memo) => (
                <div key={memo.id} className="memo-card p-4">
                  <div className="flex items-start justify-between">
                    <div className="flex-1 min-w-0" onClick={() => editMemo(memo)}>
                      <h3 className="font-medium text-gray-900 dark:text-white truncate mb-1">{memo.title}</h3>
                      <p className="text-gray-600 dark:text-gray-400 text-sm truncate mb-2 leading-relaxed">
                        {memo.content}
                      </p>
                      <div className="flex items-center justify-between">
                        <p className="text-xs text-gray-500">{new Date(memo.updatedAt).toLocaleDateString("ko-KR")}</p>
                        {memo.favorite && <Heart className="h-3 w-3 text-red-500 fill-current" />}
                      </div>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={(e: React.MouseEvent<HTMLButtonElement>) => {
                        e.stopPropagation()
                        deleteMemo(memo.id)
                      }}
                      className="text-red-600 hover:text-red-700 ml-2 text-xs"
                    >
                      삭제
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Memo Editor */}
          <div className="lg:col-span-2">
            {isEditing ? (
              <Card className="p-0">
                <CardHeader className="pb-3">
                  <CardTitle className="text-lg text-gray-900 dark:text-white">
                    {currentMemo ? "메모 수정" : "새 메모 작성"}
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <Label htmlFor="title" className="text-sm font-medium mb-2 block">
              
                    </Label>
                    <Input
                      id="title"
                      value={newMemoTitle}
                      onChange={(e: React.ChangeEvent<HTMLInputElement>) => setNewMemoTitle(e.target.value)}
                      placeholder="제목"
                      className="text-base"
                    />
                  </div>
                  <div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-3">
                      <div>
                        <Label htmlFor="category" className="text-sm font-medium mb-2 block">카테고리</Label>
                        <div className="flex gap-2">
                          <select id="category" className="input-field h-10 px-2 flex-1" value={newMemoCategory} onChange={(e) => setNewMemoCategory(e.target.value)}>
                            <option value="">선택</option>
                            {categories.map((c) => (
                              <option key={c} value={c}>{c}</option>
                            ))}
                          </select>
                          <Button type="button" variant="outline" size="icon" onClick={() => setShowCreateCategory(true)}>
                            <Tag className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                      <div>
                        <Label htmlFor="folder" className="text-sm font-medium mb-2 block">폴더</Label>
                        <div className="flex gap-2">
                          <select id="folder" className="input-field h-10 px-2 flex-1" value={newMemoFolder} onChange={(e) => setNewMemoFolder(e.target.value)}>
                            <option value="">선택</option>
                            {folders.map((f) => (
                              <option key={f} value={f}>{f}</option>
                            ))}
                          </select>
                          <Button type="button" variant="outline" size="icon" onClick={() => setShowCreateFolder(true)}>
                            <FolderPlus className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    </div>
                    
                    <div className="toolbar">
                      {/* Text Formatting */}
                      <button
                        type="button"
                        className={`toolbar-button ${currentFormat.bold ? "active" : ""}`}
                        onClick={() => execCommand("bold")}
                        title="굵게 (Ctrl+B)"
                      >
                        <Bold className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        className={`toolbar-button ${currentFormat.italic ? "active" : ""}`}
                        onClick={() => execCommand("italic")}
                        title="기울임 (Ctrl+I)"
                      >
                        <Italic className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        className={`toolbar-button ${currentFormat.underline ? "active" : ""}`}
                        onClick={() => execCommand("underline")}
                        title="밑줄 (Ctrl+U)"
                      >
                        <Underline className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        className={`toolbar-button ${currentFormat.strikethrough ? "active" : ""}`}
                        onClick={() => execCommand("strikeThrough")}
                        title="취소선"
                      >
                        <Strikethrough className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        className="toolbar-button"
                        onClick={() => execCommand("hiliteColor", "#ffff00")}
                        title="형광펜"
                      >
                        <Highlighter className="h-4 w-4" />
                      </button>

                      <div className="toolbar-divider"></div>

                      {/* Font Size */}
                      <select
                        value={currentFormat.fontSize}
                        onChange={(e) => execCommand("fontSize", e.target.value)}
                        className="toolbar-button text-xs px-2 min-w-16"
                        title="글꼴 크기"
                      >
                        <option value={1}>10px</option>
                        <option value={2}>13px</option>
                        <option value={3}>16px</option>
                        <option value={4}>18px</option>
                        <option value={5}>24px</option>
                        <option value={6}>32px</option>
                        <option value={7}>48px</option>
                      </select>

                      {/* Colors */}
                      <input
                        type="color"
                        value={currentFormat.textColor}
                        onChange={(e) => execCommand("foreColor", e.target.value)}
                        className="toolbar-button w-8 h-8 rounded cursor-pointer"
                        title="글씨 색상"
                      />
                      <input
                        type="color"
                        value={currentFormat.backgroundColor}
                        onChange={(e) => execCommand("backColor", e.target.value)}
                        className="toolbar-button w-8 h-8 rounded cursor-pointer"
                        title="배경 색상"
                      />

                      <div className="toolbar-divider"></div>

                      {/* Alignment */}
                      <button
                        type="button"
                        className={`toolbar-button ${currentFormat.textAlign === "left" ? "active" : ""}`}
                        onClick={() => execCommand("justifyLeft")}
                        title="왼쪽 정렬"
                      >
                        <AlignLeft className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        className={`toolbar-button ${currentFormat.textAlign === "center" ? "active" : ""}`}
                        onClick={() => execCommand("justifyCenter")}
                        title="가운데 정렬"
                      >
                        <AlignCenter className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        className={`toolbar-button ${currentFormat.textAlign === "right" ? "active" : ""}`}
                        onClick={() => execCommand("justifyRight")}
                        title="오른쪽 정렬"
                      >
                        <AlignRight className="h-4 w-4" />
                      </button>

                      <div className="toolbar-divider"></div>

                      {/* Lists */}
                      <button
                        type="button"
                        className="toolbar-button"
                        onClick={() => execCommand("insertUnorderedList")}
                        title="글머리 기호"
                      >
                        <List className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        className="toolbar-button"
                        onClick={() => execCommand("insertOrderedList")}
                        title="번호 매기기"
                      >
                        <ListOrdered className="h-4 w-4" />
                      </button>

                      <div className="toolbar-divider"></div>

                      {/* Advanced Features */}
                      <button type="button" className="toolbar-button" onClick={insertTable} title="표 삽입">
                        <Table className="h-4 w-4" />
                      </button>
                      <button type="button" className="toolbar-button" onClick={insertLink} title="링크 삽입">
                        <Link className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        className="toolbar-button"
                        onClick={() => execCommand("formatBlock", "blockquote")}
                        title="인용문"
                      >
                        <Quote className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        className="toolbar-button"
                        onClick={() => execCommand("formatBlock", "pre")}
                        title="코드 블록"
                      >
                        <Code className="h-4 w-4" />
                      </button>

                      <div className="toolbar-divider"></div>

                      {/* Headings */}
                      <select
                        onChange={(e) => execCommand("formatBlock", e.target.value)}
                        className="toolbar-button text-xs px-2 min-w-20"
                        title="제목 스타일"
                        defaultValue=""
                      >
                        <option value="">일반</option>
                        <option value="h1">제목 1</option>
                        <option value="h2">제목 2</option>
                        <option value="h3">제목 3</option>
                      </select>
                    </div>
                    <div
                      ref={setEditorRef}
                      contentEditable
                      className="rich-editor focus:outline-none"
                      onInput={handleEditorInput}
                      onKeyDown={handleEditorKeyDown}
                      onMouseUp={updateFormatState}
                      onKeyUp={updateFormatState}
                      dangerouslySetInnerHTML={{ __html: newMemoContent }}
                      suppressContentEditableWarning={true}
                    />
                  </div>
                  <div className="flex space-x-2">
                    <Button onClick={saveMemo}>저장</Button>
                    <Button variant="outline" onClick={() => setIsEditing(false)}>
                      취소
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ) : (
              <div className="flex items-center justify-center h-80 text-gray-500">
                <div className="text-center">
                  <PenTool className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p className="text-base">메모를 선택하거나 새 메모를 작성하세요</p>
                </div>
              </div>
            )}    
          </div>
        </div>
      </div>
    </div>

    // gitco

  )
}
