'use client'

import type { User } from '@supabase/supabase-js'

interface Props {
  initialUser: User
}

export default function DashboardClient({ initialUser }: Props) {
  return (
    <div className="container mx-auto p-8 max-w-4xl">
      <h1 className="text-4xl font-bold mb-8 text-gray-900">Dashboard</h1>
      <div className="bg-white p-6 rounded-lg shadow-md">
        <p className="text-xl mb-4">
          Bienvenido, <span className="font-semibold text-blue-600">{initialUser.email}</span>
        </p>
        <p className="text-gray-600">
          ID de usuario: <span className="font-mono bg-gray-100 px-2 py-1 rounded">{initialUser.id}</span>
        </p>
      </div>
    </div>
  )
}