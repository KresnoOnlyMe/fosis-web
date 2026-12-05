// Storage keys
const STORAGE_PREFIX = 'fosis_web_ops_'

export const STORAGE_KEYS = {
  SESSION: `${STORAGE_PREFIX}session`,
  USERS: `${STORAGE_PREFIX}users`,
  TICKETS: `${STORAGE_PREFIX}tickets`,
  PERMITS: `${STORAGE_PREFIX}permits`,
  VEHICLE_LOGS: `${STORAGE_PREFIX}vehicle_logs`,
  CHAT_MESSAGES: `${STORAGE_PREFIX}chat_messages`,
  ACTIVITY_LOGS: `${STORAGE_PREFIX}activity_logs`,
  APP_SETTINGS: `${STORAGE_PREFIX}settings`
}

// In-memory cache for large base64 work photos and OTDR PDF attachments
export const inMemoryTicketPhotoCache = new Map()

export const storageService = {
  get(key, defaultValue = null) {
    try {
      const item = localStorage.getItem(key)
      if (item === null || item === undefined) return defaultValue
      const parsed = JSON.parse(item)

      // Rehydrate tickets with in-memory photo and PDF attachments if available
      if (key === STORAGE_KEYS.TICKETS && Array.isArray(parsed)) {
        return parsed.map((t) => {
          const idKey = String(t.id || t.ticketNo || '')
          const cached = inMemoryTicketPhotoCache.get(idKey)
          if (cached) {
            return {
              ...t,
              workPhotos: (Array.isArray(t.workPhotos) && t.workPhotos.length > 0) ? t.workPhotos : cached.workPhotos,
              otdrAttachments: (Array.isArray(t.otdrAttachments) && t.otdrAttachments.length > 0) ? t.otdrAttachments : cached.otdrAttachments,
              otdrPdfAttachments: (Array.isArray(t.otdrAttachments) && t.otdrAttachments.length > 0) ? t.otdrAttachments : cached.otdrAttachments
            }
          }
          return t
        })
      }

      return parsed
    } catch (e) {
      console.warn(`[storageService] Error reading key "${key}":`, e)
      return defaultValue
    }
  },

  set(key, value) {
    try {
      // If saving tickets, also store heavy media in memory cache
      if (key === STORAGE_KEYS.TICKETS && Array.isArray(value)) {
        value.forEach((t) => {
          const idKey = String(t.id || t.ticketNo || '')
          if (idKey) {
            inMemoryTicketPhotoCache.set(idKey, {
              workPhotos: t.workPhotos || [],
              otdrAttachments: t.otdrAttachments || []
            })
          }
        })
      }

      localStorage.setItem(key, JSON.stringify(value))
      return true
    } catch (e) {
      console.warn(`[storageService] Quota/Storage Error writing key "${key}":`, e)

      // Fallback: If quota exceeded on tickets, strip heavy base64 dataUrl for localStorage
      if (key === STORAGE_KEYS.TICKETS && Array.isArray(value)) {
        try {
          const slimmed = value.map((t) => {
            const slimPhotos = Array.isArray(t.workPhotos)
              ? t.workPhotos.map((p) => ({
                  id: p.id,
                  name: p.name,
                  size: p.size,
                  sizeFormatted: p.sizeFormatted,
                  timestamp: p.timestamp,
                  // Keep small dataUrl or thumbnail placeholder
                  dataUrl: (p.dataUrl && p.dataUrl.length > 200000) ? '' : p.dataUrl
                }))
              : []

            const slimOtdr = Array.isArray(t.otdrAttachments)
              ? t.otdrAttachments.map((o) => ({
                  id: o.id,
                  name: o.name,
                  size: o.size,
                  sizeFormatted: o.sizeFormatted,
                  uploadedAt: o.uploadedAt,
                  dataUrl: (o.dataUrl && o.dataUrl.length > 200000) ? '' : o.dataUrl
                }))
              : []

            return {
              ...t,
              workPhotos: slimPhotos,
              otdrAttachments: slimOtdr,
              otdrPdfAttachments: slimOtdr
            }
          })

          localStorage.setItem(key, JSON.stringify(slimmed))
          return true
        } catch (innerErr) {
          console.error('[storageService] Slimmed ticket storage also failed:', innerErr)
          return false
        }
      }

      return false
    }
  },

  remove(key) {
    try {
      localStorage.removeItem(key)
      return true
    } catch (e) {
      console.warn(`[storageService] Error removing key "${key}":`, e)
      return false
    }
  },

  // Session specific handling (Remember Me -> localStorage, else -> sessionStorage)
  setSession(sessionData, rememberMe = true) {
    try {
      const raw = JSON.stringify(sessionData)
      if (rememberMe) {
        localStorage.setItem(STORAGE_KEYS.SESSION, raw)
        sessionStorage.removeItem(STORAGE_KEYS.SESSION)
      } else {
        sessionStorage.setItem(STORAGE_KEYS.SESSION, raw)
        localStorage.removeItem(STORAGE_KEYS.SESSION)
      }
      return true
    } catch (e) {
      console.warn('[storageService] Error setting session:', e)
      return false
    }
  },

  getSession() {
    try {
      const inSession = sessionStorage.getItem(STORAGE_KEYS.SESSION)
      if (inSession) return JSON.parse(inSession)

      const inLocal = localStorage.getItem(STORAGE_KEYS.SESSION)
      if (inLocal) return JSON.parse(inLocal)

      return null
    } catch (e) {
      console.warn('[storageService] Error getting session:', e)
      return null
    }
  },

  removeSession() {
    try {
      sessionStorage.removeItem(STORAGE_KEYS.SESSION)
      localStorage.removeItem(STORAGE_KEYS.SESSION)
      return true
    } catch (e) {
      console.warn('[storageService] Error removing session:', e)
      return false
    }
  },

  clearAllFosisData() {
    try {
      Object.values(STORAGE_KEYS).forEach((k) => {
        localStorage.removeItem(k)
        sessionStorage.removeItem(k)
      })
      return true
    } catch (e) {
      console.warn('[storageService] Error clearing all data:', e)
      return false
    }
  }
}
