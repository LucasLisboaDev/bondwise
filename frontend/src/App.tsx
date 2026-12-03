import { Route, Routes } from 'react-router-dom'

import { RequireAuth } from '@/auth/RequireAuth'
import { AppShell } from '@/components/AppShell'
import { Home } from '@/pages/Home'
import { Interview } from '@/pages/Interview'
import { Landing } from '@/pages/Landing'
import { Login } from '@/pages/Login'
import { NotFound } from '@/pages/NotFound'
import { Settings } from '@/pages/Settings'
import { Styleguide } from '@/pages/Styleguide'

export default function App() {
  return (
    <Routes>
      <Route
        path="app/talk"
        element={
          <RequireAuth>
            <Interview />
          </RequireAuth>
        }
      />
      <Route element={<AppShell />}>
        <Route index element={<Landing />} />
        <Route path="login" element={<Login />} />
        <Route path="styleguide" element={<Styleguide />} />
        <Route
          path="app"
          element={
            <RequireAuth>
              <Home />
            </RequireAuth>
          }
        />
        <Route
          path="settings"
          element={
            <RequireAuth>
              <Settings />
            </RequireAuth>
          }
        />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  )
}
