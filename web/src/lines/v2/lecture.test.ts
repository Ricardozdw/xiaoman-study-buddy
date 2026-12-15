import { afterEach, expect, it, vi } from "vitest";
import { loadLecture, saveTask } from "./lecture";

afterEach(() => vi.unstubAllGlobals());

function reply(data: unknown, mock = false, status = 200) {
  vi.stubGlobal("fetch", vi.fn(async () => new Response(JSON.stringify({ data, mock, ok: true }), { status })));
}

it("保存失败时不能把客户端模拟结果当作任务完成", async () => {
  reply({}, false, 500);
  expect(await saveTask("t", "done")).toBe(false);
  reply({ id: "t", status: "todo" });
  expect(await saveTask("t", "done")).toBe(false);
  // 计划接口默认标有 mock，真正的写入应校验返回的任务编号和状态。
  reply({ id: "t", status: "done" }, true);
  expect(await saveTask("t", "done")).toBe(true);
});

it("失败、空内容、占位讲解都允许重试，重复加载只请求一次", async () => {
  const lecture = { title: "第一讲", sections: [{ heading: "开头", content: "内容", example: "" }] };
  reply({}, false, 500);
  expect(await loadLecture(1)).toBeNull();
  reply({ ...lecture, sections: [] });
  expect(await loadLecture(1)).toBeNull();
  reply(lecture, true);
  expect(await loadLecture(1)).toBeNull();
  reply(lecture);
  expect(await Promise.all([loadLecture(1), loadLecture(1)])).toEqual([lecture, lecture]);
  expect(fetch).toHaveBeenCalledTimes(1);
});
