import { expect, it } from "vitest";
import { displayAnswer } from "./source";

it("合成大纲的内部页码不作为用户文档引用，真实 PDF 保留原句入口", () => {
  const answer = { text: "答案【第 1 页】【第 1 页】", references: [{ lecture_id: "lec-1" }, { lecture_id: "lec-1" }] };
  expect(displayAnswer(answer, [{ id: "lec-1", title: "AI 学习大纲 · Python" }])).toEqual({ text: "答案", references: [] });
  expect(displayAnswer(answer, [{ id: "lec-1", title: "AI 学习大纲 Python.pdf" }])).toBe(answer);
});
