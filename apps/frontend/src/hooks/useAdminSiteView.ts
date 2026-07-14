'use client'

import { usePathname, useRouter } from 'next/navigation'
import { useCallback, useEffect, useState } from 'react'

import { useAuth } from '@/hooks/useAuth'
import {
  clearAdminSiteView,
  isAdminAppPath,
  readAdminViewingAsCustomer,
  writeAdminViewingAsCustomer,
  ADMIN_SITE_VIEW_EVENT,
} from '@/lib/adminSiteView'
import { ADMIN_POST_LOGIN_PATH, isAdminRole } from '@/lib/auth'

/**
 * Admin-only public-site preview.
 * Auth identity stays ADMIN; only header/footer chrome switches.
 */
export function useAdminSiteView() {
  const { authenticated, role } = useAuth()
  const router = useRouter()
  const pathname = usePathname()
  const isAdmin = authenticated && isAdminRole(role)
  const [viewingAsCustomer, setViewingAsCustomer] = useState(false)

  const refresh = useCallback(() => {
    if (!isAdmin) {
      setViewingAsCustomer(false)
      return
    }
    setViewingAsCustomer(readAdminViewingAsCustomer())
  }, [isAdmin])

  useEffect(() => {
    refresh()
    window.addEventListener(ADMIN_SITE_VIEW_EVENT, refresh)
    window.addEventListener('auth-change', refresh)
    return () => {
      window.removeEventListener(ADMIN_SITE_VIEW_EVENT, refresh)
      window.removeEventListener('auth-change', refresh)
    }
  }, [refresh])

  // Auto: public routes → customer chrome; /admin* → desk chrome (auth unchanged).
  useEffect(() => {
    if (!isAdmin) {
      clearAdminSiteView()
      setViewingAsCustomer(false)
      return
    }

    if (isAdminAppPath(pathname)) {
      if (readAdminViewingAsCustomer()) {
        writeAdminViewingAsCustomer(false)
        setViewingAsCustomer(false)
      }
      return
    }

    if (!readAdminViewingAsCustomer()) {
      writeAdminViewingAsCustomer(true)
      setViewingAsCustomer(true)
    }
  }, [isAdmin, pathname])

  const enterCustomerView = useCallback(
    (href = '/') => {
      if (!isAdmin) return
      writeAdminViewingAsCustomer(true)
      setViewingAsCustomer(true)
      router.push(href)
    },
    [isAdmin, router],
  )

  const exitCustomerView = useCallback(() => {
    writeAdminViewingAsCustomer(false)
    setViewingAsCustomer(false)
    router.push(ADMIN_POST_LOGIN_PATH)
  }, [router])

  return {
    isAdmin,
    viewingAsCustomer: isAdmin && viewingAsCustomer,
    enterCustomerView,
    exitCustomerView,
  }
}
