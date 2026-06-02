import { io } from 'socket.io-client'

let socket = null

export function getSocket() {
  if (!socket) {
    socket = io(import.meta.env.VITE_SOCKET_URL || 'http://localhost:5000', {
      auth: { token: localStorage.getItem('th_token') },
      autoConnect: false,
    })
  }
  return socket
}

export function connectSocket() { getSocket().connect() }
export function disconnectSocket() { getSocket()?.disconnect(); socket = null }
