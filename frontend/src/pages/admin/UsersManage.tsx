import { useEffect, useState } from 'react'
import { api } from '../../api/client'
import AdminTable from '../../components/admin/AdminTable'
import AdminModal from '../../components/admin/AdminModal'
import LoadingSkeleton from '../../components/admin/LoadingSkeleton'
import { ChatsCircle, ChatsTeardrop, NotePencil } from '@phosphor-icons/react'
import type { AdminVisitor, AdminVisitorDetail } from '../../types'

export default function UsersManage() {
  const [visitors, setVisitors] = useState<AdminVisitor[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedVisitor, setSelectedVisitor] = useState<AdminVisitorDetail | null>(null)
  const [detailLoading, setDetailLoading] = useState(false)

  // Edit message
  const [editModal, setEditModal] = useState<{ open: boolean; messageId: number; content: string }>({ open: false, messageId: 0, content: '' })
  const [replyModal, setReplyModal] = useState<{ open: boolean; messageId: number; reply: string; messageContent: string }>({ open: false, messageId: 0, reply: '', messageContent: '' })
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    api.get<AdminVisitor[]>('/admin/visitors')
      .then(setVisitors)
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  const openVisitorDetail = async (visitor: AdminVisitor) => {
    setDetailLoading(true)
    try {
      const detail = await api.get<AdminVisitorDetail>(`/admin/visitors/${visitor.id}`)
      setSelectedVisitor(detail)
    } catch {}
    setDetailLoading(false)
  }

  const handleEditMessage = async () => {
    if (!editModal.content.trim()) return
    setSaving(true)
    try {
      await api.put(`/admin/visitors/messages/${editModal.messageId}`, { message: editModal.content })
      setEditModal({ open: false, messageId: 0, content: '' })
      if (selectedVisitor) openVisitorDetail(selectedVisitor as any)
    } catch {}
    setSaving(false)
  }

  const handleReply = async () => {
    setSaving(true)
    try {
      await api.put(`/admin/visitors/messages/${replyModal.messageId}/reply`, { admin_reply: replyModal.reply })
      setReplyModal({ open: false, messageId: 0, reply: '', messageContent: '' })
      if (selectedVisitor) openVisitorDetail(selectedVisitor as any)
    } catch {}
    setSaving(false)
  }

  if (loading) return <LoadingSkeleton rows={6} />

  return (
    <div>
      <div className="flex items-center gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold">用户管理</h1>
          <p className="text-sm mt-1" style={{ color: 'var(--text-secondary)' }}>共 {visitors.length} 位访客用户</p>
        </div>
      </div>

      <AdminTable
        columns={[
          { key: 'username', label: '用户名', render: v => (
            <span style={{ color: v.username ? undefined : 'var(--text-secondary)' }}>
              {v.username || '（未填）'}
            </span>
          )},
          { key: 'job_position', label: '岗位', render: v => (
            <span className="text-xs">{v.job_position || '-'}</span>
          )},
          { key: 'contact', label: '联系方式', render: v => (
            <span className="text-xs">{v.contact || '-'}</span>
          )},
          { key: 'created_at', label: '登录时间', width: '170px', sortable: true, render: v =>
            new Date(v.created_at).toLocaleString()
          },
        ]}
        data={visitors as any}
        keyField="id"
        searchPlaceholder="搜索用户名、岗位..."
        pageSize={15}
        onRowClick={v => openVisitorDetail(v as AdminVisitor)}
      />

      {/* Visitor Detail Modal */}
      <AdminModal open={selectedVisitor !== null} onClose={() => setSelectedVisitor(null)}
        title={selectedVisitor ? `用户详情 — ${selectedVisitor.username || '匿名'}` : ''}
        loading={detailLoading}>
        {detailLoading ? <LoadingSkeleton rows={4} /> : selectedVisitor && (
          <div className="space-y-5 max-h-[60vh] overflow-y-auto">
            {/* Basic Info */}
            <div>
              <h4 className="text-xs font-semibold mb-2" style={{ color: 'var(--accent)' }}>基本信息</h4>
              <div className="grid grid-cols-2 gap-2 text-xs">
                <div><span className="opacity-60">用户名：</span>{selectedVisitor.username || '-'}</div>
                <div><span className="opacity-60">岗位：</span>{selectedVisitor.job_position || '-'}</div>
                <div><span className="opacity-60">联系方式：</span>{selectedVisitor.contact || '-'}</div>
                <div><span className="opacity-60">登录时间：</span>{new Date(selectedVisitor.created_at).toLocaleString()}</div>
              </div>
            </div>

            {/* AI Conversations */}
            <div>
              <div className="flex items-center gap-1.5 mb-2">
                <ChatsCircle size={14} style={{ color: 'var(--accent)' }} />
                <h4 className="text-xs font-semibold" style={{ color: 'var(--accent)' }}>AI 对话记录</h4>
              </div>
              {selectedVisitor.chat_logs.length === 0 ? (
                <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>暂无对话</p>
              ) : (
                <div className="space-y-2 max-h-40 overflow-y-auto">
                  {selectedVisitor.chat_logs.map(log => (
                    <div key={log.id} className="p-2.5 rounded-lg text-xs"
                      style={{ backgroundColor: 'var(--bg-secondary)' }}>
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-[10px] opacity-50">{new Date(log.created_at).toLocaleString()}</span>
                        {log.is_unanswered && (
                          <span className="text-[10px] px-1.5 py-0.5 rounded text-white" style={{ backgroundColor: '#ef4444' }}>未回答</span>
                        )}
                      </div>
                      <p className="font-medium mb-0.5">问：{log.question}</p>
                      <p className="opacity-70 line-clamp-2">答：{log.answer || '(空)'}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Messages */}
            <div>
              <div className="flex items-center gap-1.5 mb-2">
                <ChatsTeardrop size={14} style={{ color: 'var(--accent)' }} />
                <h4 className="text-xs font-semibold" style={{ color: 'var(--accent)' }}>用户留言</h4>
              </div>
              {selectedVisitor.messages.length === 0 ? (
                <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>暂无留言</p>
              ) : (
                <div className="space-y-2">
                  {selectedVisitor.messages.map(msg => (
                    <div key={msg.id} className="p-3 rounded-lg text-xs"
                      style={{ backgroundColor: 'var(--bg-secondary)' }}>
                      <div className="flex items-center gap-1.5 mb-1">
                        <span className="text-[10px] opacity-50">{new Date(msg.created_at).toLocaleString()}</span>
                        <button onClick={() => setEditModal({ open: true, messageId: msg.id, content: msg.message })}
                          className="ml-auto p-1 rounded hover:opacity-70 transition-opacity"
                          style={{ color: 'var(--accent)' }}>
                          <NotePencil size={12} />
                        </button>
                      </div>
                      <p className="mb-1">{msg.message}</p>
                      {msg.admin_reply && (
                        <div className="mt-1.5 p-2 rounded text-xs"
                          style={{ backgroundColor: 'color-mix(in srgb, var(--accent) 8%, transparent)', borderLeft: '2px solid var(--accent)' }}>
                          <span className="font-medium" style={{ color: 'var(--accent)' }}>回复：</span>
                          {msg.admin_reply}
                        </div>
                      )}
                      <button onClick={() => setReplyModal({ open: true, messageId: msg.id, reply: msg.admin_reply || '', messageContent: msg.message })}
                        className="mt-1.5 text-[10px] px-2 py-0.5 rounded transition-all hover:opacity-80"
                        style={{ backgroundColor: 'var(--accent)', color: 'white' }}>
                        {msg.admin_reply ? '编辑回复' : '添加回复'}
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </AdminModal>

      {/* Edit Message Modal */}
      {editModal.open && (
        <AdminModal open={true} onClose={() => setEditModal({ open: false, messageId: 0, content: '' })}
          onConfirm={handleEditMessage} confirmText="保存" loading={saving} title="编辑留言">
          <textarea value={editModal.content} onChange={e => setEditModal(p => ({ ...p, content: e.target.value }))}
            className="w-full px-3 py-2 rounded-lg border text-sm resize-none"
            style={{ borderColor: 'var(--border)', backgroundColor: 'var(--bg-primary)', color: 'var(--text-primary)' }}
            rows={4} />
        </AdminModal>
      )}

      {/* Reply Modal */}
      {replyModal.open && (
        <AdminModal open={true} onClose={() => setReplyModal({ open: false, messageId: 0, reply: '', messageContent: '' })}
          onConfirm={handleReply} confirmText="保存回复" loading={saving} title="管理员回复">
          <div className="space-y-3">
            <div>
              <p className="text-xs font-medium mb-1">用户留言：</p>
              <p className="text-xs p-2 rounded" style={{ backgroundColor: 'var(--bg-secondary)' }}>
                {replyModal.messageContent}
              </p>
            </div>
            <textarea value={replyModal.reply} onChange={e => setReplyModal(p => ({ ...p, reply: e.target.value }))}
              placeholder="输入管理员回复..."
              className="w-full px-3 py-2 rounded-lg border text-sm resize-none"
              style={{ borderColor: 'var(--border)', backgroundColor: 'var(--bg-primary)', color: 'var(--text-primary)' }}
              rows={3} />
          </div>
        </AdminModal>
      )}
    </div>
  )
}
