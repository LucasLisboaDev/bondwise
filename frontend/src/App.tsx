import { Route, Routes } from 'react-router-dom'

import { RequireAuth } from '@/auth/RequireAuth'
import { AppShell } from '@/components/AppShell'
import { About } from '@/pages/About'
import { Contact } from '@/pages/Contact'
import { Home } from '@/pages/Home'
import { HowItWorks } from '@/pages/HowItWorks'
import { Interview } from '@/pages/Interview'
import { Landing } from '@/pages/Landing'
import { Login } from '@/pages/Login'
import { NotFound } from '@/pages/NotFound'
import { Profile } from '@/pages/Profile'
import { PublicProfile } from '@/pages/PublicProfile'
import { Settings } from '@/pages/Settings'
import { Styleguide } from '@/pages/Styleguide'
import { Styles } from '@/pages/Styles'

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
        <Route path="how-it-works" element={<HowItWorks />} />
        <Route path="styles" element={<Styles />} />
        <Route path="about" element={<About />} />
        <Route path="contact" element={<Contact />} />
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
