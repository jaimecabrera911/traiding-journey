import { useCallback, useMemo, useEffect } from 'react';
import { auth } from '../firebase';
import { firebaseEntries } from '../services/firebaseEntries';
import { firebaseJournals } from '../services/firebaseJournals';
import React, { useState } from 'react';
import { useDiaryColumns } from './useDiaryColumns';
import {
  AppState,
  TradingJournal,
  TradeEntry,
  TradingPlan,
  DEFAULT_COLUMNS,
  DEFAULT_TRADING_PLAN,
  ColumnDefinition,
  TradeImage
} from '../types/trading';


export function useTradingJournalWithColumns() {
  const [appState, setAppState] = useState<AppState>({ journals: [], activeJournalId: '', tradingPlan: DEFAULT_TRADING_PLAN });
  const [loading, setLoading] = useState(true);

  // Crear un estado válido siempre
  const validAppState = useMemo((): AppState => {
    if (appState && Array.isArray(appState.journals)) {
      return appState;
    }
    return { journals: [], activeJournalId: '', tradingPlan: DEFAULT_TRADING_PLAN };
  }, [appState]);

  // Obtener journal activo - MEMOIZADO
  const activeJournal = useMemo(() => {
    return validAppState.journals.find(j => j.id === validAppState.activeJournalId) || validAppState.journals[0];
  }, [validAppState.journals, validAppState.activeJournalId]);

  // Usar el nuevo sistema de columnas
  const {
    columns: diaryColumns,
    visibleColumns,
    loading: columnsLoading,
    error: columnsError,
    addColumn,
    updateColumn,
    deleteColumn,
    toggleColumnVisibility,
    reorderColumns,
    saveColumns
  } = useDiaryColumns();

  // Función para generar IDs únicos
  const generateId = () => Date.now().toString() + Math.random().toString(36).substr(2, 9);

  const uid = auth.currentUser?.uid
  useEffect(() => {
    if (!uid) {
      setLoading(false);
      return;
    }
    ;(async () => {
      setLoading(true);
      const remoteJournals = await firebaseJournals.list(uid)
      if (!remoteJournals || remoteJournals.length === 0) {
        setLoading(false);
        return
      }
      const enriched = [] as TradingJournal[]
      for (const j of remoteJournals) {
        const entries = await firebaseJournals.getEntries(uid, j.id)
        enriched.push({
          id: j.id,
          name: j.name || '',
          entries: entries as any,
          customColumns: diaryColumns,
          mt5Config: {
            broker: 'Deriv (SVG) LLC',
            accountNumber: j.mt5Config?.accountNumber || j.id.substring(0, 8),
            serverName: j.mt5Config?.serverName || 'DerivSVG-Server-02',
            password: j.mt5Config?.password || '',
            balance: j.mt5Config?.balance ?? 1000,
            equity: j.mt5Config?.equity ?? 1000,
            margin: j.mt5Config?.margin ?? 0,
            freeMargin: j.mt5Config?.freeMargin ?? 1000,
            connected: j.mt5Config?.connected ?? false
          }
        })
      }
      setAppState(prev => ({
        ...prev,
        journals: enriched,
        activeJournalId: enriched[0]?.id || prev.activeJournalId
      }))
      setLoading(false);
    })()
  }, [uid, diaryColumns])

  // Sincronizar columnas del journal activo con el sistema de columnas
  useEffect(() => {
    if (!activeJournal || columnsLoading || diaryColumns.length === 0) return;
    setAppState(prev => {
      const current = prev.journals.find(j => j.id === activeJournal.id);
      if (!current) return prev;
      const equal = current.customColumns.length === diaryColumns.length && current.customColumns.every((c, i) => {
        const d = diaryColumns[i];
        return c.id === d.id && c.key === d.key && c.name === d.name && c.type === d.type && c.visible === d.visible && c.order === d.order;
      });
      if (equal) return prev;
      const updatedJournals = prev.journals.map(journal =>
        journal.id === activeJournal.id
          ? { ...journal, customColumns: diaryColumns }
          : journal
      );
      return { ...prev, journals: updatedJournals };
    });
  }, [diaryColumns, activeJournal?.id, columnsLoading, setAppState]);

  // Funciones de gestión de journals
  const createJournal = useCallback((name: string) => {
    const newJournal: TradingJournal = {
      id: generateId(),
      name,
      entries: [],
      customColumns: [...diaryColumns], // Usar las columnas actuales del sistema
      mt5Config: {
        broker: 'Deriv (SVG) LLC',
        accountNumber: generateId().substr(0, 8),
        serverName: 'DerivSVG-Server-02',
        password: '',
        balance: 1000.00,
        equity: 1000.00,
        margin: 0.00,
        freeMargin: 1000.00,
        connected: false,
      }
    };

    setAppState(prev => ({
      ...prev,
      journals: [...prev.journals, newJournal],
      activeJournalId: newJournal.id
    }));
    const uid = auth.currentUser?.uid
    if (uid) {
      firebaseJournals.save(uid, newJournal.id, { name })
    }
  }, [diaryColumns, setAppState]);

  const updateJournalName = useCallback((journalId: string, name: string) => {
    setAppState(prev => ({
      ...prev,
      journals: prev.journals.map(j =>
        j.id === journalId ? { ...j, name } : j
      )
    }));
    const uid = auth.currentUser?.uid
    if (uid) {
      firebaseJournals.update(uid, journalId, { name })
    }
  }, [setAppState]);

  const deleteJournal = useCallback((journalId: string) => {
    setAppState(prev => {
      const filteredJournals = prev.journals.filter(j => j.id !== journalId);
      const newActiveId = filteredJournals.length > 0 ? filteredJournals[0].id : '';

      return {
        ...prev,
        journals: filteredJournals,
        activeJournalId: newActiveId
      };
    });
    const uid = auth.currentUser?.uid
    if (uid) {
      firebaseJournals.remove(uid, journalId)
    }
  }, [setAppState]);

  const setActiveJournal = useCallback((journalId: string) => {
    setAppState(prev => ({
      ...prev,
      activeJournalId: journalId
    }));
  }, [setAppState]);

  // Funciones de gestión de entradas
  const createTradeEntry = useCallback((entry: Omit<TradeEntry, 'id'>) => {
    if (!activeJournal) return;
    const newEntry: TradeEntry = {
      ...entry,
      id: generateId(),
      operationNumber: activeJournal.entries.length + 1
    };

    setAppState(prev => ({
      ...prev,
      journals: prev.journals.map(j =>
        j.id === activeJournal.id
          ? { ...j, entries: [...j.entries, newEntry] }
          : j
      )
    }));
    const uid = auth.currentUser?.uid;
    if (uid) {
      firebaseEntries.saveEntry(uid, activeJournal.id, newEntry.id, newEntry);
    }
  }, [activeJournal?.id, setAppState]);

  const updateTradeEntry = useCallback((entryId: string, updates: Partial<TradeEntry>) => {
    if (!activeJournal) return;
    setAppState(prev => ({
      ...prev,
      journals: prev.journals.map(j =>
        j.id === activeJournal.id
          ? {
            ...j,
            entries: j.entries.map(e =>
              e.id === entryId ? { ...e, ...updates } : e
            )
          }
          : j
      )
    }));
    const uid = auth.currentUser?.uid;
    if (uid) {
      firebaseEntries.updateEntry(uid, activeJournal.id, entryId, updates);
    }
  }, [activeJournal?.id, setAppState]);

  const deleteTradeEntry = useCallback((entryId: string) => {
    if (!activeJournal) return;
    setAppState(prev => ({
      ...prev,
      journals: prev.journals.map(j =>
        j.id === activeJournal.id
          ? {
            ...j,
            entries: j.entries.filter(e => e.id !== entryId).map((e, index) => ({
              ...e,
              operationNumber: index + 1
            }))
          }
          : j
      )
    }));
    const uid = auth.currentUser?.uid;
    if (uid) {
      firebaseEntries.deleteEntry(uid, activeJournal.id, entryId);
    }
  }, [activeJournal?.id, setAppState]);

  // Funciones de gestión de imágenes
  const addImageToEntry = useCallback((entryId: string, image: TradeImage) => {
    if (!activeJournal) return;
    setAppState(prev => ({
      ...prev,
      journals: prev.journals.map(j =>
        j.id === activeJournal.id
          ? {
            ...j,
            entries: j.entries.map(e =>
              e.id === entryId
                ? {
                  ...e,
                  screenshots: [...(e.screenshots || []), image]
                }
                : e
            )
          }
          : j
      )
    }));
    const uid = auth.currentUser?.uid;
    if (uid) {
      const current = activeJournal.entries.find(e => e.id === entryId);
      const nextScreens = [...(current?.screenshots || []), image];
      firebaseEntries.updateEntry(uid, activeJournal.id, entryId, { screenshots: nextScreens });
    }
  }, [activeJournal?.id, setAppState]);

  const removeImageFromEntry = useCallback((entryId: string, imageId: string) => {
    if (!activeJournal) return;
    setAppState(prev => ({
      ...prev,
      journals: prev.journals.map(j =>
        j.id === activeJournal.id
          ? {
            ...j,
            entries: j.entries.map(e =>
              e.id === entryId
                ? {
                  ...e,
                  screenshots: (e.screenshots || []).filter(img => img.id !== imageId)
                }
                : e
            )
          }
          : j
      )
    }));
    const uid = auth.currentUser?.uid;
    if (uid) {
      const current = activeJournal.entries.find(e => e.id === entryId);
      const nextScreens = (current?.screenshots || []).filter(img => img.id !== imageId);
      firebaseEntries.updateEntry(uid, activeJournal.id, entryId, { screenshots: nextScreens });
    }
  }, [activeJournal?.id, setAppState]);

  // Funciones de gestión del plan de trading
  const updateTradingPlan = useCallback((updates: Partial<TradingPlan>) => {
    setAppState(prev => ({
      ...prev,
      tradingPlan: { ...prev.tradingPlan, ...updates }
    }));
  }, [setAppState]);

  const toggleChecklistItem = useCallback((index: number) => {
    setAppState(prev => ({
      ...prev,
      tradingPlan: {
        ...prev.tradingPlan,
        checklist: prev.tradingPlan.checklist.map((item, i) =>
          i === index ? { ...item, completed: !item.completed } : item
        )
      }
    }));
  }, [setAppState]);

  const resetChecklist = useCallback(() => {
    setAppState(prev => ({
      ...prev,
      tradingPlan: {
        ...prev.tradingPlan,
        checklist: prev.tradingPlan.checklist.map(item => ({ ...item, completed: false }))
      }
    }));
  }, [setAppState]);

  // Funciones de configuración MT5
  const updateMT5Config = useCallback((journalId: string, config: any) => {
    setAppState(prev => ({
      ...prev,
      journals: prev.journals.map(j =>
        j.id === journalId ? { ...j, mt5Config: { ...j.mt5Config, ...config } } : j
      )
    }));
  }, [setAppState]);

  // Funciones de planPoints (mock - no implementadas)
  const addPlanPoint = useCallback((point: string) => {
    console.log('Mock: addPlanPoint', point);
  }, []);

  const updatePlanPoint = useCallback((index: number, point: string) => {
    console.log('Mock: updatePlanPoint', index, point);
  }, []);

  const deletePlanPoint = useCallback((index: number) => {
    console.log('Mock: deletePlanPoint', index);
  }, []);

  // Funciones de exportación
  const exportData = useCallback(() => {
    const dataStr = JSON.stringify(validAppState, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `trading-journal-${new Date().toISOString().split('T')[0]}.json`;
    link.click();
    URL.revokeObjectURL(url);
  }, [validAppState]);

  const handleExportJournalCSV = useCallback((journalId: string) => {
    const journal = validAppState.journals.find(j => j.id === journalId);
    if (!journal) return;

    const headers = ['#', 'Fecha', 'Hora', 'Activo', 'Tipo', 'Precio Entrada', 'Precio Salida', 'Cantidad', 'Beneficio', 'Razón', 'Lección'];
    const csvContent = [
      headers.join(','),
      ...journal.entries.map(entry => [
        entry.operationNumber,
        entry.fecha || '',
        entry.hora || '',
        entry.activo || '',
        entry.tipoOperacion || '',
        entry.customFields?.precioEntrada || '',
        entry.customFields?.precioSalida || '',
        entry.customFields?.cantidad || '',
        entry.beneficio || '',
        entry.razonEntrada || '',
        entry.leccion || ''
      ].join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${journal.name}-${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  }, [validAppState]);

  const handleExportAllJournalsCSV = useCallback(() => {
    validAppState.journals.forEach(journal => {
      handleExportJournalCSV(journal.id);
    });
  }, [validAppState, handleExportJournalCSV]);

  // Funciones de columnas (usando el nuevo sistema)
  const handleColumnsChange = useCallback((newColumns: ColumnDefinition[]) => {
    saveColumns(newColumns);
  }, [saveColumns]);

  const handleToggleColumn = useCallback((columnId: string) => {
    toggleColumnVisibility(columnId);
  }, [toggleColumnVisibility]);

  return {
    // Estado
    appState: validAppState,
    activeJournal,
    loading,
    columns: diaryColumns,
    visibleColumns,
    columnsLoading,
    columnsError,

    // Gestión de journals
    createJournal,
    updateJournalName,
    deleteJournal,
    setActiveJournal,

    // Gestión de entradas
    createTradeEntry,
    updateTradeEntry,
    deleteTradeEntry,

    // Gestión de imágenes
    addImageToEntry,
    removeImageFromEntry,

    // Gestión del plan de trading
    updateTradingPlan,
    toggleChecklistItem,
    resetChecklist,
    addPlanPoint,
    updatePlanPoint,
    deletePlanPoint,

    // Configuración MT5
    updateMT5Config,

    // Exportación
    exportData,
    handleExportJournalCSV,
    handleExportAllJournalsCSV,

    // Gestión de columnas (nuevo sistema)
    handleColumnsChange,
    handleToggleColumn,
    reorderColumns,
  };
}
