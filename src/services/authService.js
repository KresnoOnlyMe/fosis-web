import { storageService, STORAGE_KEYS } from './storageService.js'
import apiClient from './apiClient.js'

export const authService = {
  /**
   * Validates employeeId / email / username and user-specific password.
   * Compares strictly against user's own credentials in MySQL or local storage.
   * Stores session in localStorage if rememberMe is true, else sessionStorage.
   */
  async login(identifier, password, rememberMe = true) {
    if (!identifier || !password) {
      throw new Error('Username or PIN is incorrect.')
    }

    const cleanId = String(identifier).trim().toLowerCase()
    const cleanPw = String(password).trim()

    // 1. Authenticate strictly against Backend MySQL API
    try {
      const res = await apiClient.post('/auth/login', {
        username: cleanId,
        email: cleanId,
        passwordPin: cleanPw,
        password: cleanPw
      })

      if (res.data?.success && res.data?.user) {
        const u = res.data.user
        const isSanderlina =
          cleanId === 'sanderlina.imelda' ||
          cleanId === 'sanderlina' ||
          String(u.username || '').toLowerCase() === 'sanderlina.imelda' ||
          String(u.username || '').toLowerCase() === 'sanderlina' ||
          String(u.name || '').toLowerCase() === 'sanderlina imelda' ||
          u.employeeId === 'EMP-001' ||
          u.id === 'usr-001' ||
          u.id === 1

        const finalRole = isSanderlina ? 'Administration Hub' : (u.role === 'Super Admin' ? 'Administration Hub' : u.role)
        const finalUsername = isSanderlina ? 'sanderlina.imelda' : (u.username || u.name.toLowerCase().replace(/\s+/g, '.'))
        const isSuperAdminFlag = isSanderlina ? true : (u.isSuperAdmin === true || String(u.role || '').toLowerCase().includes('super admin') || String(u.role || '').toLowerCase().includes('administration hub'))
        const canDeleteFlag = isSanderlina ? true : (u.canDelete === true)

        const session = {
          user: {
            userId: u.id,
            id: u.id,
            employeeId: u.employeeId || `EMP-${String(u.id).slice(-3)}`,
            username: finalUsername,
            name: u.name,
            email: u.email,
            role: finalRole,
            region: u.region || finalRole,
            phone: u.phone,
            initials: u.initials || u.name.slice(0, 2).toUpperCase(),
            canCreate: u.canCreate !== false,
            canEdit: u.canEdit !== false,
            canDelete: canDeleteFlag,
            isSuperAdmin: isSuperAdminFlag,
            canImportPermit: u.canImportPermit !== false,
            canExportPdf: u.canExportPdf !== false
          },
          token: res.data.token,
          loginAt: new Date().toISOString(),
          rememberMe: Boolean(rememberMe)
        }

        storageService.setSession(session, rememberMe)
        try {
          localStorage.setItem('fosis_auth_token', session.token)
        } catch (e) {}

        // Sync user into local active list if not present
        const currentUsers = storageService.get(STORAGE_KEYS.USERS, [])
        if (!currentUsers.some((x) => String(x.id) === String(u.id) || x.email === u.email)) {
          storageService.set(STORAGE_KEYS.USERS, [...currentUsers, session.user])
        }

        return session.user
      }

      throw new Error(res.data?.message || 'Username or PIN is incorrect.')
    } catch (apiErr) {
      const serverMsg = apiErr.response?.data?.message || apiErr.message || 'Username or PIN is incorrect.'
      throw new Error(serverMsg)
    }
  },

  logout() {
    storageService.removeSession()
    try {
      localStorage.removeItem('fosis_auth_token')
    } catch (e) {}
  },

  getSession() {
    const session = storageService.getSession()
    if (!session || !session.user) return null
    const u = session.user
    const isSanderlina =
      String(u.username || '').toLowerCase() === 'sanderlina.imelda' ||
      String(u.username || '').toLowerCase() === 'sanderlina' ||
      String(u.name || '').toLowerCase() === 'sanderlina imelda' ||
      u.employeeId === 'EMP-001' ||
      u.id === 1

    if (isSanderlina) {
      u.role = 'Administration Hub'
      u.isSuperAdmin = true
      u.username = 'sanderlina.imelda'
      u.canDelete = true
    }
    return u
  },

  restoreSession() {
    return this.getSession()
  },

  /**
   * Change user password with backend verification & fallback local sync
   */
  async changePassword({ oldPassword, newPassword, confirmPassword }) {
    const session = storageService.getSession()
    const user = session?.user
    if (!user) {
      throw new Error('Your authentication session has expired. Please sign in again.')
    }

    if (!oldPassword || !newPassword) {
      throw new Error('Current password and new password are required.')
    }

    if (newPassword !== confirmPassword) {
      throw new Error('New password confirmation does not match.')
    }

    if (newPassword.length < 6) {
      throw new Error('New password must be at least 6 characters long.')
    }

    // 1. Backend API Authentication
    try {
      const res = await apiClient.post('/auth/change-password', {
        oldPassword: String(oldPassword).trim(),
        newPassword: String(newPassword).trim(),
        confirmPassword: String(confirmPassword).trim(),
        userId: user.id || user.userId,
        email: user.email,
        username: user.username
      })
      if (!res.data?.success) {
        throw new Error(res.data?.message || 'Failed to update password.')
      }
    } catch (apiErr) {
      const errMsg = apiErr.response?.data?.message || apiErr.message || 'Failed to update password.'
      throw new Error(errMsg)
    }

    // 2. Sync password in local storage cached users if present
    const currentUsers = storageService.get(STORAGE_KEYS.USERS, [])
    const userIdx = currentUsers.findIndex(
      (u) => String(u.id) === String(user.id) || u.email === user.email || u.username === user.username
    )

    if (userIdx !== -1) {
      const target = currentUsers[userIdx]
      target.passwordPin = String(newPassword).trim()
      target.password = String(newPassword).trim()
      currentUsers[userIdx] = target
      storageService.set(STORAGE_KEYS.USERS, currentUsers)
    }

    return {
      success: true,
      message: 'Account password updated successfully.'
    }
  }
}
