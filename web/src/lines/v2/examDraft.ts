import type { Quiz } from "./api";

type Draft = { index: number; answers: Record<string, string> };
const key = (id: string) => "xm-exam:" + id;

// 试卷 ID 由后端按用户独立生成。只把位置和选项编号留在当前标签页。
export function readExamDraft(quiz: Pick<Quiz, "id" | "questions">): Draft {
  const draft: Draft = { index: 0, answers: {} };
  try {
    const saved = JSON.parse(sessionStorage.getItem(key(quiz.id)) || "null");
    if (saved && Number.isInteger(saved.index) && saved.index >= 0 && saved.index < quiz.questions.length) {
      draft.index = saved.index;
    }
    for (const q of quiz.questions) {
      const choice = saved?.answers?.[q.id];
      if (q.options.some(option => option.id === choice)) draft.answers[q.id] = choice;
    }
  } catch { /* 私密模式或旧版数据不影响答题。 */ }
  return draft;
}

export function saveExamDraft(id: string, draft: Draft | null) {
  try {
    if (draft) sessionStorage.setItem(key(id), JSON.stringify(draft));
    else sessionStorage.removeItem(key(id));
  } catch { /* 浏览器禁用存储时继续在内存中答题。 */ }
}
