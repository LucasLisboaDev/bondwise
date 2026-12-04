import { Route, Routes } from 'react-router-dom'

import { RequireAuth } from '@/auth/RequireAuth'
import { AppShell } from '@/components/AppShell'
import { Home } from '@/pages/Home'
import { Interview } from '@/pages/Interview'
import { Landing } from '@/pages/Landing'
import { Login } from '@/pages/Login'
import { NotFound } from '@/pages/NotFound'
import { Profile } from '@/pages/Profile'
import { PublicProfile } from '@/pages/PublicProfile'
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
          path="app/profile"
          element={
            <RequireAuth>
              <Profile />
            </RequireAuth>
          }
        />
        <Route path="p/:slug" element={<PublicProfile />} />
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
