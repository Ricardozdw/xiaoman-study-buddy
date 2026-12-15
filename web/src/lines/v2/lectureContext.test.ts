import { describe, expect, it } from "vitest";
import { canResumePractice, studyLectureId, taskLectureId } from "./lectureContext";

const practice = { id: "p1", kind: "practice", status: "todo", ref: { lecture_no: 1, lecture_id: "lec-1" } };
const learn = { ...practice, id: "l1", kind: "learn", ref: { ...practice.ref, source: "lecture" } };
const quiz = { lecture_id: "lec-1", mode: "practice", questions: [{ lecture_id: "lec-1" }] };

describe("学习任务的讲次", () => {
  it("优先用任务的真实资料编号，缺失时按讲次补全", () => {
    expect(taskLectureId({ lecture_id: "pdf-id", lecture_no: 1 })).toBe("pdf-id");
    expect(taskLectureId({ lecture_no: 1 })).toBe("lec-1");
    expect(taskLectureId(undefined)).toBe("");
  });
  it("学完后留在当天讲次，重看或加学时使用打开的讲次", () => {
    expect(studyLectureId([learn, practice], null)).toBe("lec-1");
    expect(studyLectureId([{ ...learn, status: "done" }, practice], null)).toBe("lec-1");
    expect(studyLectureId([practice], null)).toBe("lec-1");
    expect(studyLectureId([learn], 4)).toBe("lec-4");
    expect(studyLectureId([], null)).toBe("");
  });
  it("只恢复本次练习的未完成题组，拒绝串讲、混合题组和旧任务", () => {
    expect(canResumePractice(practice, quiz)).toBe(true);
    expect(canResumePractice(practice, { ...quiz, task_id: "p1" })).toBe(true);
    for (const change of [
      { lecture_id: "lec-6" }, { questions: [{ lecture_id: "lec-6" }] },
      { task_id: "yesterday" }, { mode: "review" }, { completed: true }, { questions: [] },
    ]) expect(canResumePractice(practice, { ...quiz, ...change })).toBe(false);
  });
});
