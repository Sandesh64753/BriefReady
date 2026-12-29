import assert from "node:assert/strict";
import { beforeEach, describe, it } from "node:test";

import {
  archiveConversation,
  clearConversationHistory,
  deleteConversation,
  exportConversation,
  getAllConversations,
  getConversation,
  importConversation,
  restoreConversation,
  saveConversation,
  updateConversation,
} from "../src/services/conversationStorage.js";

function createMockStorage({ throwQuota = false } = {}) {
  const store = new Map();
  return {
    getItem(key) {
      return store.has(key) ? store.get(key) : null;
    },
    setItem(key, val) {
      if (throwQuota) {
        const err = new Error("QuotaExceededError");
        err.name = "QuotaExceededError";
        throw err;
      }
      store.set(key, String(val));
    },
    removeItem(key) {
      store.delete(key);
    },
  };
}

function makeConv(id, title, updatedAt = "2026-12-29T10:00:00.000Z") {
  return {
    id,
    projectTitle: title,
    createdAt: "2026-12-27T10:00:00.000Z",
    updatedAt,
    lastActivityAt: updatedAt,
    status: "active",
    messages: [
      {
        id: "msg_1",
        conversation_id: id,
        role: "user",
        content: `Requirements for ${title}`,
        timestamp: "2026-12-27T10:00:00.000Z",
        message_type: "CLIENT_REQUIREMENT",
      },
    ],
    projectContext: {
      originalRequirements: `Requirements for ${title}`,
      requirements: [],
      questions: [],
      deliverables: [],
      brief: null,
      readiness: null,
      humanReview: null,
    },
    analysisVersions: [],
    schemaVersion: 1,
  };
}

describe("conversationStorage", () => {
  beforeEach(() => {
    globalThis.window = { localStorage: createMockStorage() };
  });

  it("saves, restores, updates, archives, and deletes conversations independently", () => {
    const c1 = makeConv("conv_1", "Bakery Site", "2026-12-28T10:00:00.000Z");
    const c2 = makeConv("conv_2", "Clothing Store", "2026-12-29T10:00:00.000Z");

    assert.equal(saveConversation(c1).ok, true);
    assert.equal(saveConversation(c2).ok, true);

    // Prevent silent overwrite on duplicate ID
    assert.equal(saveConversation(c1).ok, false);

    // Restores sorted by most recently updated
    const { conversations } = getAllConversations();
    assert.equal(conversations.length, 2);
    assert.equal(conversations[0].id, "conv_2");
    assert.equal(getConversation("conv_1").projectTitle, "Bakery Site");

    // Rename & update
    const upd = updateConversation("conv_1", (c) => ({ ...c, projectTitle: "Artisan Bakery" }));
    assert.equal(upd.ok, true);
    assert.equal(getConversation("conv_1").projectTitle, "Artisan Bakery");

    // Archive & restore
    archiveConversation("conv_1");
    assert.equal(getConversation("conv_1").status, "archived");
    restoreConversation("conv_1");
    assert.equal(getConversation("conv_1").status, "active");

    // Delete
    deleteConversation("conv_1");
    assert.equal(getConversation("conv_1"), null);
    assert.equal(getConversation("conv_2").projectTitle, "Clothing Store");
  });

  it("handles corrupted localStorage JSON gracefully", () => {
    globalThis.window.localStorage.setItem("briefready_conversations_v1", "{corrupt-json");
    const res = getAllConversations();
    assert.deepEqual(res.conversations, []);
    assert.match(res.error, /corrupted/i);
  });

  it("handles storage quota errors gracefully", () => {
    globalThis.window = { localStorage: createMockStorage({ throwQuota: true }) };
    const res = saveConversation(makeConv("conv_q", "Quota Test"));
    assert.equal(res.ok, false);
    assert.match(res.error, /quota/i);
  });

  it("exports and imports conversations with validation", () => {
    const c1 = makeConv("conv_exp", "Exported Project");
    saveConversation(c1);
    const json = exportConversation("conv_exp");
    assert.ok(json.includes("Exported Project"));

    clearConversationHistory();
    assert.equal(getAllConversations().conversations.length, 0);

    const impOk = importConversation(json);
    assert.equal(impOk.ok, true);
    assert.equal(getConversation("conv_exp").projectTitle, "Exported Project");

    const impBad = importConversation("not-valid-json");
    assert.equal(impBad.ok, false);
  });
});
