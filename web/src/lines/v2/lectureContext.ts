import type { Task } from "../../api/types";

type LectureTask = { id: string; kind: string; status: string; ref?: Task["ref"] };

export function taskLectureId(ref: Task["ref"]): string {
  return ref?.lecture_id || (ref?.lecture_no ? `lec-${ref.lecture_no}` : "");
}

// 讲解、复习、加学都使用正在看的讲次，不能让历史问答选中的示例讲义覆盖它。
export function studyLectureId(tasks: LectureTask[], opened: number | null): string {
  const related = tasks.filter(t => t.ref?.lecture_no && (t.kind !== "learn" || t.ref.source === "lecture"));
  if (opened !== null) {
    return taskLectureId(related.find(t => t.ref?.lecture_no === opened)?.ref ?? { lecture_no: opened });
  }
  const current = related.find(t => t.status !== "done") ?? related.at(-1);
  return taskLectureId(current?.ref);
}

type SavedQuiz = {
  lecture_id?: string;
  task_id?: string;
  mode?: string;
  completed?: boolean;
  questions?: { lecture_id?: string }[];
};

export function canResumePractice(task: LectureTask, quiz: SavedQuiz): boolean {
  const id = taskLectureId(task.ref);
  return task.kind === "practice" && task.status !== "done" && !!id && !quiz.completed &&
    quiz.lecture_id === id && (!quiz.task_id || quiz.task_id === task.id) &&
    quiz.mode === "practice" && !!quiz.questions?.length && quiz.questions.every(q => q.lecture_id === id);
}
