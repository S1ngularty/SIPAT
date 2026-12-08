import { useEffect, useRef, useState } from 'react'
import { useAuth } from '@clerk/react'
import { io, type Socket } from 'socket.io-client'
import { SOCKET_URL } from '../api/client'
import type { VideoStatus } from '../api/types'

export type AdminRealtimeVideoEvent = {
  type: 'video.updated'
  videoId: string
  status: VideoStatus
  occurredAt: string
}

/**
 * City-admin-only live updates.
 *
 * The server verifies both the Clerk token and the database role before the
 * socket is registered, so a farmer session cannot join this channel.
 */
export function useAdminRealtime(
  onVideoUpdated: (event: AdminRealtimeVideoEvent) => void,
) {
  const { getToken } = useAuth()
  const [connected, setConnected] = useState(false)
  const handlerRef = useRef(onVideoUpdated)

  useEffect(() => {
    handlerRef.current = onVideoUpdated
  }, [onVideoUpdated])

  useEffect(() => {
    let active = true
    let socket: Socket | null = null

    const start = async () => {
      const token = await getToken()

      if (!active || !token) {
        return
      }

      socket = io(SOCKET_URL, {
        autoConnect: false,
        transports: ['websocket', 'polling'],
        auth: async (callback) => {
          // A fresh token is used for every reconnect attempt.
          const freshToken = await getToken()
          callback({ token: freshToken ?? '' })
        },
      })

      socket.on('connect', () => {
        if (active) {
          setConnected(true)
        }
      })

      socket.on('disconnect', () => {
        if (active) {
          setConnected(false)
        }
      })

      socket.on('connect_error', () => {
        if (active) {
          setConnected(false)
        }
      })

      socket.on('video.updated', (event: AdminRealtimeVideoEvent) => {
        if (active) {
          handlerRef.current(event)
        }
      })

      socket.connect()
    }

    void start().catch(() => {
      if (active) {
        setConnected(false)
      }
    })

    return () => {
      active = false
      socket?.disconnect()
      socket = null
    }
  }, [getToken])

  return { connected }
}
