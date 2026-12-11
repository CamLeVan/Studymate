import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { ScreenId } from './types';
import type { ScheduleItem } from '../services/api';
import {loadLocalThemeMode,saveLocalThemeMode,type ThemeMode} from '../theme/local-theme';

interface NavigationContextValue {
  searchQuery:string;
  setSearchQuery:(query:string)=>void;
  selectedGroupId:string;
  setSelectedGroupId:(id:string)=>void;
  selectedDocumentId:string;
  setSelectedDocumentId:(id:string)=>void;
  selectedAssignmentId:string;
  setSelectedAssignmentId:(id:string)=>void;
  selectedScheduleItem:ScheduleItem|null;
  setSelectedScheduleItem:(item:ScheduleItem|null)=>void;
  selectedCourseId:string;
  setSelectedCourseId:(id:string)=>void;
  selectedQuizId:string;
  setSelectedQuizId:(id:string)=>void;
  selectedUserId:string;
  setSelectedUserId:(id:string)=>void;
  userStatusFilter:'all'|'active'|'locked';
  setUserStatusFilter:(status:'all'|'active'|'locked')=>void;
  taskDeadlineFilter:'Hôm nay'|'Tuần này'|'Tất cả';
  setTaskDeadlineFilter:(value:'Hôm nay'|'Tuần này'|'Tất cả')=>void;
  selectedFeedbackId:string;
  setSelectedFeedbackId:(id:string)=>void;
  selectedSectionId:string;
  setSelectedSectionId:(id:string)=>void;
  authCode:string;
  setAuthCode:(code:string)=>void;
  authEmail:string;
  setAuthEmail:(email:string)=>void;
  authPurpose:'verify'|'reset';
  setAuthPurpose:(purpose:'verify'|'reset')=>void;
  currentId: ScreenId;
  history: ScreenId[];
  navigate: (id: ScreenId) => void;
  goBack: () => void;
  reset: (id: ScreenId) => void;
  toast: string | null;
  showToast: (msg: string) => void;
  fontSizeMode: 'Nhỏ' | 'Vừa' | 'Lớn';
  setFontSizeMode: (m: 'Nhỏ' | 'Vừa' | 'Lớn') => void;
  themeMode: ThemeMode;
  setThemeMode: (m: ThemeMode) => void;
  languageMode: 'Tiếng Việt' | 'English';
  setLanguageMode: (m: 'Tiếng Việt' | 'English') => void;
}

const NavigationContext = createContext<NavigationContextValue | null>(null);

export const NavigationProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [searchQuery,setSearchQuery]=useState('');
  const [selectedGroupId,setSelectedGroupId]=useState('');
  const [selectedDocumentId,setSelectedDocumentId]=useState('');
  const [selectedAssignmentId,setSelectedAssignmentId]=useState('');
  const [selectedScheduleItem,setSelectedScheduleItem]=useState<ScheduleItem|null>(null);
  const [selectedCourseId,setSelectedCourseId]=useState('');
  const [selectedQuizId,setSelectedQuizId]=useState('');
  const [selectedUserId,setSelectedUserId]=useState('');
  const [userStatusFilter,setUserStatusFilter]=useState<'all'|'active'|'locked'>('all');
  const [taskDeadlineFilter,setTaskDeadlineFilter]=useState<'Hôm nay'|'Tuần này'|'Tất cả'>('Tất cả');
  const [selectedFeedbackId,setSelectedFeedbackId]=useState('');
  const [selectedSectionId,setSelectedSectionId]=useState('');
  const [authCode,setAuthCode]=useState('');
  const [authEmail,setAuthEmail]=useState('');
  const [authPurpose,setAuthPurpose]=useState<'verify'|'reset'>('verify');
  const [history, setHistory] = useState<ScreenId[]>(['u01_splash']);
  const [toast, setToast] = useState<string | null>(null);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const [fontSizeMode, setFontSizeMode] = useState<'Nhỏ' | 'Vừa' | 'Lớn'>('Vừa');
  const [themeMode, setThemeMode] = useState<ThemeMode>('Sáng');
  const [themeLoaded,setThemeLoaded]=useState(false);
  useEffect(()=>{let active=true;loadLocalThemeMode().then(mode=>{if(active&&mode)setThemeMode(mode)}).catch(()=>{}).finally(()=>{if(active)setThemeLoaded(true)});return()=>{active=false}},[]);
  useEffect(()=>{if(themeLoaded)void saveLocalThemeMode(themeMode).catch(()=>{})},[themeLoaded,themeMode]);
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

  const value = useMemo(
    () => ({
      searchQuery,setSearchQuery,
      selectedGroupId,setSelectedGroupId,selectedDocumentId,setSelectedDocumentId,selectedAssignmentId,setSelectedAssignmentId,
      selectedScheduleItem,setSelectedScheduleItem,
      selectedCourseId,setSelectedCourseId,
      selectedQuizId,setSelectedQuizId,
      selectedUserId,setSelectedUserId,
      userStatusFilter,setUserStatusFilter,
      taskDeadlineFilter,setTaskDeadlineFilter,
      selectedFeedbackId,setSelectedFeedbackId,
      selectedSectionId,setSelectedSectionId,
      authCode,setAuthCode,authEmail,setAuthEmail,authPurpose,setAuthPurpose,
      currentId,
      history,
      navigate,
      goBack,
      reset,
      toast,
      showToast,
      fontSizeMode,
      setFontSizeMode,
      themeMode,
      setThemeMode,
      languageMode,
      setLanguageMode,
    }),
    [
      searchQuery,
      selectedGroupId,selectedDocumentId,selectedAssignmentId,
      selectedScheduleItem,
      selectedCourseId,
      selectedQuizId,
      selectedUserId,
      userStatusFilter,
      taskDeadlineFilter,
      selectedFeedbackId,
      selectedSectionId,
      authCode,authEmail,authPurpose,
      currentId,
      history,
      navigate,
      goBack,
      reset,
      toast,
      showToast,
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
