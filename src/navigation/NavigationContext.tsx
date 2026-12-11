import React, { createContext, useCallback, useContext, useMemo, useRef, useState } from 'react';
import { ScreenId } from './types';

export interface ChatMessage {
  id: string;
  sender: string;
  text: string;
  isMe?: boolean;
  time?: string;
}

export interface TaskComment {
  id: string;
  author: string;
  text: string;
  time: string;
}

interface NavigationContextValue {
  currentId: ScreenId;
  history: ScreenId[];
  navigate: (id: ScreenId) => void;
  goBack: () => void;
  reset: (id: ScreenId) => void;
  toast: string | null;
  showToast: (msg: string) => void;
  // Interactive demo state
  subtasksDone: Record<string, boolean>;
  toggleSubtask: (key: string) => void;
  chatMessages: ChatMessage[];
  sendChatMessage: (text: string) => void;
  taskComments: TaskComment[];
  addTaskComment: (text: string) => void;
  fontSizeMode: 'Nhỏ' | 'Vừa' | 'Lớn';
  setFontSizeMode: (m: 'Nhỏ' | 'Vừa' | 'Lớn') => void;
  themeMode: 'Sáng' | 'Tối' | 'Tự động';
  setThemeMode: (m: 'Sáng' | 'Tối' | 'Tự động') => void;
  languageMode: 'Tiếng Việt' | 'English';
  setLanguageMode: (m: 'Tiếng Việt' | 'English') => void;
}

const NavigationContext = createContext<NavigationContextValue | null>(null);

export const NavigationProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [history, setHistory] = useState<ScreenId[]>(['u01_splash']);
  const [toast, setToast] = useState<string | null>(null);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const [subtasksDone, setSubtasksDone] = useState<Record<string, boolean>>({
    sub1: true,
    sub2: false,
  });

  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([
    { id: '1', sender: 'Văn Cầm', text: 'Mọi người xem wireframe Home giúp mình nhé' },
    { id: '2', sender: 'Quốc Triệu', text: 'Đã xem, thêm icon là ổn' },
    { id: '3', sender: 'Nguyễn Văn A', text: 'Ok, tối nay mình cập nhật', isMe: true },
    { id: '4', sender: 'Danh Linh', text: 'Nhớ nộp bản nháp trước 15/10' },
  ]);

  const [taskComments, setTaskComments] = useState<TaskComment[]>([
    { id: 'c1', author: 'Thu Trang', text: 'Wireframe ổn, thêm icon là nộp!', time: '10:20' },
    { id: 'c2', author: 'Quốc Triệu', text: 'Em đã cập nhật icon, mọi người xem lại giúp', time: '10:45' },
    { id: 'c3', author: 'Danh Linh', text: 'Link Figma mới đã gắn vào tệp đính kèm', time: '11:02' },
  ]);

  const [fontSizeMode, setFontSizeMode] = useState<'Nhỏ' | 'Vừa' | 'Lớn'>('Vừa');
  const [themeMode, setThemeMode] = useState<'Sáng' | 'Tối' | 'Tự động'>('Sáng');
  const [languageMode, setLanguageMode] = useState<'Tiếng Việt' | 'English'>('Tiếng Việt');

  const currentId = history[history.length - 1];

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(null), 2200);
  }, []);

  const navigate = useCallback((id: ScreenId) => {
    setHistory((prev) => (prev[prev.length - 1] === id ? prev : [...prev.slice(-30), id]));
  }, []);

  const goBack = useCallback(() => {
    setHistory((prev) => (prev.length > 1 ? prev.slice(0, -1) : prev));
  }, []);

  const reset = useCallback((id: ScreenId) => {
    setHistory([id]);
  }, []);

  const toggleSubtask = useCallback((key: string) => {
    setSubtasksDone((prev) => ({ ...prev, [key]: !prev[key] }));
  }, []);

  const sendChatMessage = useCallback((text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;
    setChatMessages((prev) => [
      ...prev,
      { id: String(Date.now()), sender: 'Nguyễn Văn A', text: trimmed, isMe: true },
    ]);
  }, []);

  const addTaskComment = useCallback((text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;
    setTaskComments((prev) => [
      ...prev,
      { id: String(Date.now()), author: 'Nguyễn Văn A', text: trimmed, time: 'Vừa xong' },
    ]);
  }, []);

  const value = useMemo(
    () => ({
      currentId,
      history,
      navigate,
      goBack,
      reset,
      toast,
      showToast,
      subtasksDone,
      toggleSubtask,
      chatMessages,
      sendChatMessage,
      taskComments,
      addTaskComment,
      fontSizeMode,
      setFontSizeMode,
      themeMode,
      setThemeMode,
      languageMode,
      setLanguageMode,
    }),
    [
      currentId,
      history,
      navigate,
      goBack,
      reset,
      toast,
      showToast,
      subtasksDone,
      toggleSubtask,
      chatMessages,
      sendChatMessage,
      taskComments,
      addTaskComment,
      fontSizeMode,
      themeMode,
      languageMode,
    ],
  );

  return <NavigationContext.Provider value={value}>{children}</NavigationContext.Provider>;
};

export const useNav = (): NavigationContextValue => {
  const ctx = useContext(NavigationContext);
  if (!ctx) throw new Error('useNav must be used inside NavigationProvider');
  return ctx;
};
