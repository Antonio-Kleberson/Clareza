import React, { useState, useRef, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '@/contexts/AuthContext'

export default function UserMenu() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)
  const ref = useRef(null)

  useEffect(() => {
    const onClickOutside = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false)
    }
    document.addEventListener('mousedown', onClickOutside)
    return () => document.removeEventListener('mousedown', onClickOutside)
  }, [])

  const initials = (user?.name || user?.email || 'U')
    .trim()
    .split(' ')
    .map(p => p[0]?.toUpperCase())
    .slice(0, 2)
    .join('')

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen(o => !o)}
        className="h-9 w-9 rounded-full bg-indigo-600 text-white font-semibold flex items-center justify-center shadow hover:bg-indigo-500 focus:outline-none"
        aria-label="Abrir menu de usuário"
      >
        {initials}
      </button>

      {open && (
        <div className="absolute right-0 mt-2 w-60 rounded-lg border bg-white shadow-lg z-50">
          <div className="p-3 border-b">
            <p className="text-sm font-semibold text-gray-900 truncate">{user?.name || 'Usuário'}</p>
            <p className="text-xs text-gray-500 truncate">{user?.email}</p>
          </div>
          <ul className="py-1">
            <li>
              <button
                onClick={() => { setOpen(false); navigate('/settings') }}
                className="w-full text-left px-3 py-2 text-sm hover:bg-gray-50"
              >
                Configurações
              </button>
            </li>
          </ul>
        </div>
      )}
    </div>
  )
}
