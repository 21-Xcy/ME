import { Routes, Route } from 'react-router-dom'
import Layout from './components/Layout'
import AdminLayout from './components/AdminLayout'
import Home from './pages/Home'
import Resume from './pages/Resume'
import Knowledge from './pages/Knowledge'
import KnowledgeArticle from './pages/KnowledgeArticle'
import AIChat from './pages/AIChat'
import Projects from './pages/Projects'
import Contact from './pages/Contact'
import Certificates from './pages/Certificates'
import Login from './pages/admin/Login'
import Dashboard from './pages/admin/Dashboard'
import ArticlesManage from './pages/admin/ArticlesManage'
import ArticleEditor from './pages/admin/ArticleEditor'
import ChatLogs from './pages/admin/ChatLogs'
import UsersManage from './pages/admin/UsersManage'
import Settings from './pages/admin/Settings'
import { AuthProvider } from './contexts/AuthContext'
import { ToastProvider } from './contexts/ToastContext'

export default function App() {
  return (
    <AuthProvider>
      <ToastProvider>
      <Routes>
        {/* Client routes */}
        <Route element={<Layout />}>
          <Route path="/" element={<Home />} />
          <Route path="/resume" element={<Resume />} />
          <Route path="/knowledge" element={<Knowledge />} />
          <Route path="/knowledge/:id" element={<KnowledgeArticle />} />
          <Route path="/ai-chat" element={<AIChat />} />
          <Route path="/projects" element={<Projects />} />
          <Route path="/certificates" element={<Certificates />} />
          <Route path="/contact" element={<Contact />} />
        </Route>
        {/* Admin routes */}
        <Route path="/admin/login" element={<Login />} />
        <Route path="/admin" element={<AdminLayout />}>
          <Route index element={<Dashboard />} />
          <Route path="articles" element={<ArticlesManage />} />
          <Route path="articles/new" element={<ArticleEditor />} />
          <Route path="articles/:id/edit" element={<ArticleEditor />} />
          <Route path="chat-logs" element={<ChatLogs />} />
          <Route path="users" element={<UsersManage />} />
          <Route path="settings" element={<Settings />} />
        </Route>
      </Routes>
      </ToastProvider>
    </AuthProvider>
  )
}
