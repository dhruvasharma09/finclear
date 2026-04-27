import { createContext, ReactNode, useContext, useMemo, useState } from 'react';

export type Avatar = {
  name: string;
  emoji: string;
  personality: string;
};

type AppContextType = {
  selectedAvatar: Avatar;
  userName: string;
  setAvatar: (avatar: Avatar) => void;
  setUserName: (name: string) => void;
};

const defaultAvatar: Avatar = {
  name: 'Finley',
  emoji: '🦊',
  personality: 'Friendly and practical financial guide',
};

const AppContext = createContext<AppContextType | undefined>(undefined);

type AppProviderProps = {
  children: ReactNode;
};

export function AppProvider({ children }: AppProviderProps) {
  const [selectedAvatar, setAvatar] = useState<Avatar>(defaultAvatar);
  const [userName, setUserName] = useState('');

  const value = useMemo(
    () => ({
      selectedAvatar,
      userName,
      setAvatar,
      setUserName,
    }),
    [selectedAvatar, userName]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useAppContext() {
  const context = useContext(AppContext);

  if (!context) {
    throw new Error('useAppContext must be used within an AppProvider');
  }

  return context;
}
