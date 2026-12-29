"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  SCHEMA_VERSION,
  archiveConversation as archiveInStore,
  clearConversationHistory,
  deleteConversation as deleteInStore,
  exportConversation as exportFromStore,
  getActiveConversationId,
  getAllConversations,
  importConversation as importToStore,
  restoreConversation as restoreInStore,
  saveConversation as saveToStore,
  setActiveConversationId,
  updateConversation as updateInStore,
} from "@/services/conversationStorage";

export function useConversations() {
  const [conversations, setConversations] = useState([]);
  const [activeId, setActiveId] = useState(null);
  const [hydrated, setHydrated] = useState(false);
  const [storageError, setStorageError] = useState(null);

  useEffect(() => {
    let active = true;
    queueMicrotask(() => {
      if (!active) return;
      const { conversations: loaded, error } = getAllConversations();
      const savedActiveId = getActiveConversationId();
      setConversations(loaded);
      if (savedActiveId && loaded.some((c) => c.id === savedActiveId)) {
        setActiveId(savedActiveId);
      }
      setStorageError(error);
      setHydrated(true);
    });
    return () => {
      active = false;
    };
  }, []);

  const activeConversation = useMemo(
    () => conversations.find((c) => c.id === activeId) || null,
    [conversations, activeId]
  );

  const openConversation = useCallback((id) => {
    setActiveId(id);
    setActiveConversationId(id);
  }, []);

  const createConversation = useCallback(
    ({
      projectTitle,
      originalRequirements,
      analysis,
      questions = [],
      deliverables = [],
      brief = null,
      readiness = null,
    }) => {
      const now = new Date().toISOString();
      const convId = `conv_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
      const title =
        projectTitle ||
        analysis?.project?.project_type ||
        originalRequirements.slice(0, 48).trim() ||
        "Untitled Project";

      const initialMessages = [
        {
          id: `msg_${Date.now()}_1`,
          conversation_id: convId,
          role: "user",
          content: originalRequirements,
          timestamp: now,
          message_type: "CLIENT_REQUIREMENT",
          analysis_version: 1,
        },
        {
          id: `msg_${Date.now()}_2`,
          conversation_id: convId,
          role: "assistant",
          content: `Initial analysis completed: ${analysis?.summary?.confirmed_count ?? 0} confirmed, ${analysis?.summary?.unclear_count ?? 0} unclear, ${analysis?.summary?.missing_count ?? 0} missing.`,
          timestamp: now,
          message_type: "AI_ANALYSIS",
          analysis_version: 1,
        },
      ];

      const newConv = {
        id: convId,
        projectTitle: title,
        createdAt: now,
        updatedAt: now,
        lastActivityAt: now,
        status: "active",
        messages: initialMessages,
        timeline: [
          {
            id: `tl_${Date.now()}_1`,
            label: "Project created & original requirements submitted",
            timestamp: now,
          },
          {
            id: `tl_${Date.now()}_2`,
            label: "Initial AI analysis & evidence verification completed",
            timestamp: now,
          },
        ],
        projectContext: {
          originalRequirements,
          analysis,
          requirements: analysis?.requirements || [],
          excludedRequirements: analysis?.excluded_requirements || [],
          missingInformation: analysis?.missing_information || [],
          questions,
          deliverables,
          brief,
          readiness,
          humanReview: null,
          changes: [],
        },
        analysisVersions: [
          {
            version: 1,
            timestamp: now,
            summary: analysis?.summary || null,
          },
        ],
        schemaVersion: SCHEMA_VERSION,
      };

      const res = saveToStore(newConv);
      if (res.ok) {
        setConversations(res.conversations);
        setActiveId(convId);
        setActiveConversationId(convId);
        setStorageError(null);
        return newConv;
      }
      setStorageError(res.error);
      return null;
    },
    []
  );

  const updateConversation = useCallback((id, updater) => {
    const res = updateInStore(id, updater);
    if (res.ok) {
      setConversations(res.conversations);
      setStorageError(null);
      return res.conversation;
    }
    setStorageError(res.error);
    return null;
  }, []);

  const renameConversation = useCallback(
    (id, newTitle) => {
      const trimmed = newTitle.trim();
      if (!trimmed) return null;
      return updateConversation(id, (c) => ({ ...c, projectTitle: trimmed }));
    },
    [updateConversation]
  );

  const deleteConversation = useCallback(
    (id) => {
      const res = deleteInStore(id);
      if (res.ok) {
        setConversations(res.conversations);
        if (activeId === id) setActiveId(null);
        setStorageError(null);
      } else {
        setStorageError(res.error);
      }
      return res;
    },
    [activeId]
  );

  const archiveConversation = useCallback((id) => {
    const res = archiveInStore(id);
    if (res.ok) {
      setConversations(res.conversations);
      setStorageError(null);
    } else {
      setStorageError(res.error);
    }
    return res;
  }, []);

  const restoreConversation = useCallback((id) => {
    const res = restoreInStore(id);
    if (res.ok) {
      setConversations(res.conversations);
      setStorageError(null);
    } else {
      setStorageError(res.error);
    }
    return res;
  }, []);

  const searchConversations = useCallback(
    (query = "", { includeArchived = false } = {}) => {
      const q = query.trim().toLowerCase();
      return conversations.filter((c) => {
        if (!includeArchived && c.status === "archived") return false;
        if (includeArchived && c.status !== "archived") return false;
        if (!q) return true;
        if (c.projectTitle.toLowerCase().includes(q)) return true;
        return c.messages.some((m) => m.content.toLowerCase().includes(q));
      });
    },
    [conversations]
  );

  const exportConversation = useCallback((id) => exportFromStore(id), []);

  const importConversation = useCallback((jsonText) => {
    const res = importToStore(jsonText);
    if (res.ok) {
      setConversations(res.conversations);
      setStorageError(null);
    } else {
      setStorageError(res.error);
    }
    return res;
  }, []);

  const clearAllConversations = useCallback(() => {
    const res = clearConversationHistory();
    if (res.ok) {
      setConversations([]);
      setActiveId(null);
      setStorageError(null);
    } else {
      setStorageError(res.error);
    }
    return res;
  }, []);

  return {
    conversations,
    activeConversation,
    activeId,
    hydrated,
    storageError,
    createConversation,
    openConversation,
    updateConversation,
    renameConversation,
    deleteConversation,
    archiveConversation,
    restoreConversation,
    searchConversations,
    exportConversation,
    importConversation,
    clearAllConversations,
  };
}
