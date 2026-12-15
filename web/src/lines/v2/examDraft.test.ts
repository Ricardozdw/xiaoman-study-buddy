import { afterEach, expect, it, vi } from "vitest";
import { readExamDraft, saveExamDraft } from "./examDraft";

const quiz = { id: "paper", questions: ["one", "two"].map(id => ({ id, stem: id, options: [{ id: "A", text: "甲" }] })) };
const empty = { index: 0, answers: {} };
afterEach(() => vi.unstubAllGlobals());

it("按试卷恢复页面和答案，提交后清除，不接受未知选项", () => {
  const store = new Map();
  vi.stubGlobal("sessionStorage", { setItem: store.set.bind(store), getItem: store.get.bind(store), removeItem: store.delete.bind(store) });
  saveExamDraft(quiz.id, { index: 1, answers: { one: "A", two: "Z", unknown: "A" } });
  expect(readExamDraft(quiz)).toEqual({ index: 1, answers: { one: "A" } });
  expect(readExamDraft({ ...quiz, id: "different" })).toEqual(empty);
  saveExamDraft(quiz.id, null);
  expect(readExamDraft(quiz)).toEqual(empty);
});
