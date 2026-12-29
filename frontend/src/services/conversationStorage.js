const STORAGE_KEY = "briefready_conversations_v1";
const ACTIVE_ID_KEY = "briefready_active_conversation_id_v1";
export const SCHEMA_VERSION = 1;

function isBrowser() {
  return typeof window !== "undefined" && typeof window.localStorage !== "undefined";
}

function sortByUpdatedDesc(list) {
  return [...list].sort(
    (a, b) => new Date(b.updatedAt || 0).getTime() - new Date(a.updatedAt || 0).getTime()
  );
}

export function validateConversationShape(conv) {
  if (!conv || typeof conv !== "object" || Array.isArray(conv)) return false;
  if (typeof conv.id !== "string" || !conv.id.trim()) return false;
  if (typeof conv.projectTitle !== "string") return false;
  if (typeof conv.createdAt !== "string" || typeof conv.updatedAt !== "string") return false;
  if (!["active", "completed", "archived"].includes(conv.status)) return false;
  if (!Array.isArray(conv.messages)) return false;
  if (!conv.projectContext || typeof conv.projectContext !== "object") return false;
  return true;
}

function readRawStore() {
  if (!isBrowser()) {
    return { conversations: [], error: null };
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return { conversations: [], error: null };
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return {
        conversations: [],
        error: "Saved conversation history format was invalid.",
      };
    }
    const valid = parsed.filter(validateConversationShape);
    return { conversations: sortByUpdatedDesc(valid), error: null };
  } catch {
    return {
      conversations: [],
      error: "Saved conversation history was corrupted and could not be read.",
    };
  }
}

function writeRawStore(conversations) {
  if (!isBrowser()) {
    return { ok: false, error: "localStorage is unavailable." };
  }
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(sortByUpdatedDesc(conversations)));
    return { ok: true, error: null };
  } catch (err) {
    const isQuota =
      err?.name === "QuotaExceededError" ||
      err?.code === 22 ||
      err?.code === 1014;
    return {
      ok: false,
      error: isQuota
        ? "Browser storage quota exceeded. Export or delete old conversations to free space."
        : "Unable to save conversation to browser storage.",
    };
  }
}

export function getAllConversations() {
  return readRawStore();
}

export function getConversation(id) {
  if (!id) return null;
  const { conversations } = readRawStore();
  return conversations.find((c) => c.id === id) || null;
}

export function saveConversation(conversation) {
  if (!validateConversationShape(conversation)) {
    return { ok: false, error: "Invalid conversation structure." };
  }
  const { conversations, error } = readRawStore();
  if (error) {
    return { ok: false, error };
  }
  if (conversations.some((c) => c.id === conversation.id)) {
    return { ok: false, error: "A conversation with this ID already exists." };
  }
  const next = [conversation, ...conversations];
  const writeRes = writeRawStore(next);
  return { ...writeRes, conversations: writeRes.ok ? sortByUpdatedDesc(next) : conversations };
}

export function updateConversation(id, updater) {
  const { conversations, error } = readRawStore();
  if (error) return { ok: false, error };

  const idx = conversations.findIndex((c) => c.id === id);
  if (idx === -1) {
    return { ok: false, error: "Conversation not found." };
  }

  const current = conversations[idx];
  const updated = typeof updater === "function" ? updater(current) : { ...current, ...updater };
  const stamped = {
    ...updated,
    updatedAt: new Date().toISOString(),
    lastActivityAt: new Date().toISOString(),
    schemaVersion: SCHEMA_VERSION,
  };

  if (!validateConversationShape(stamped)) {
    return { ok: false, error: "Updated conversation failed validation." };
  }

  const next = [...conversations];
  next[idx] = stamped;
  const writeRes = writeRawStore(next);
  return {
    ...writeRes,
    conversation: stamped,
    conversations: writeRes.ok ? sortByUpdatedDesc(next) : conversations,
  };
}

export function deleteConversation(id) {
  const { conversations, error } = readRawStore();
  if (error) return { ok: false, error };
  const next = conversations.filter((c) => c.id !== id);
  const writeRes = writeRawStore(next);
  if (writeRes.ok && getActiveConversationId() === id) {
    setActiveConversationId(null);
  }
  return { ...writeRes, conversations: writeRes.ok ? next : conversations };
}

export function archiveConversation(id) {
  return updateConversation(id, (c) => ({ ...c, status: "archived" }));
}

export function restoreConversation(id) {
  return updateConversation(id, (c) => ({ ...c, status: "active" }));
}

export function clearConversationHistory() {
  if (!isBrowser()) return { ok: false, error: "localStorage is unavailable." };
  try {
    window.localStorage.removeItem(STORAGE_KEY);
    window.localStorage.removeItem(ACTIVE_ID_KEY);
    return { ok: true, error: null, conversations: [] };
  } catch {
    return { ok: false, error: "Failed to clear conversation history." };
  }
}

export function exportConversation(id) {
  const conv = getConversation(id);
  if (!conv) return null;
  return JSON.stringify(conv, null, 2);
}

export function importConversation(jsonText) {
  let parsed;
  try {
    parsed = JSON.parse(jsonText);
  } catch {
    return { ok: false, error: "Imported file is not valid JSON." };
  }

  if (!validateConversationShape(parsed)) {
    return {
      ok: false,
      error: "Imported JSON does not match the BriefReady conversation schema.",
    };
  }

  const { conversations } = readRawStore();
  const collision = conversations.some((c) => c.id === parsed.id);
  const imported = collision
    ? {
        ...parsed,
        id: `conv_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
        projectTitle: `${parsed.projectTitle} (Imported)`,
        updatedAt: new Date().toISOString(),
      }
    : parsed;

  return saveConversation(imported);
}

export function getActiveConversationId() {
  if (!isBrowser()) return null;
  try {
    return window.localStorage.getItem(ACTIVE_ID_KEY);
  } catch {
    return null;
  }
}

export function setActiveConversationId(id) {
  if (!isBrowser()) return;
  try {
    if (id) {
      window.localStorage.setItem(ACTIVE_ID_KEY, id);
    } else {
      window.localStorage.removeItem(ACTIVE_ID_KEY);
    }
  } catch {
    // Ignore storage errors for active pointer
  }
}
