import {
  createContext,
  PropsWithChildren,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react';
import { io, Socket } from 'socket.io-client';
import Constants from 'expo-constants';
import { useAuth } from '@/hooks/useAuth';

// Derive socket base URL from API URL by stripping /api suffix
const RAW_URL =
  process.env.EXPO_PUBLIC_API_URL ??
  (Constants.expoConfig?.extra?.apiUrl as string | undefined) ??
  'http://localhost:4000/api';

const SOCKET_URL = RAW_URL.replace(/\/api\/?$/, '');

type SocketContextValue = { socket: Socket | null };
const SocketContext = createContext<SocketContextValue>({ socket: null });

export const SocketProvider = ({ children }: PropsWithChildren) => {
  const { token, status } = useAuth();
  const socketRef = useRef<Socket | null>(null);
  const [socket, setSocket] = useState<Socket | null>(null);

  useEffect(() => {
    // Disconnect if not authenticated
    if (status !== 'authenticated' || !token) {
      socketRef.current?.disconnect();
      socketRef.current = null;
      setSocket(null);
      return;
    }

    // Disconnect any stale socket before creating a new one
    socketRef.current?.disconnect();

    const s = io(SOCKET_URL, {
      auth: { token },
      transports: ['websocket'],
      autoConnect: true,
      reconnection: true,
      reconnectionDelay: 2000,
      reconnectionAttempts: 10,
    });

    socketRef.current = s;
    setSocket(s);

    return () => {
      s.disconnect();
      socketRef.current = null;
      setSocket(null);
    };
  }, [token, status]);

  return (
    <SocketContext.Provider value={{ socket }}>
      {children}
    </SocketContext.Provider>
  );
};

export const useSocket = () => useContext(SocketContext).socket;
