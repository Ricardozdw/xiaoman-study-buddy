import { api } from "../../api/client";
import type { Task } from "../../api/types";

export type Lecture = {
  title: string;
  sections: { heading: string; content: string; example: string }[];
  label: string;
};

const inflight = new Map<number, Promise<Lecture | null>>();

export function loadLecture(unitNo: number) {
  const running = inflight.get(unitNo);
  if (running) return running;
  const request = api<Lecture>("/api/v2/lecture", { method: "POST", body: JSON.stringify({ unit_no: unitNo }) })
    .then(({ source, envelope }) => {
      const data = envelope.data;
      if (source !== "api" || !envelope.ok || envelope.mock || !Array.isArray(data?.sections) ||
          !data.sections.length || !data.sections.every(s => s?.content?.trim())) return null;
      return data;
    })
    .finally(() => inflight.delete(unitNo));
  inflight.set(unitNo, request);
  return request;
}

export async function saveTask(id: string, status: Task["status"]) {
  const { source, envelope } = await api<Task>(`/api/tasks/${encodeURIComponent(id)}`, {
    method: "PATCH", body: JSON.stringify({ status }),
  });
  return source === "api" && envelope.ok && envelope.data?.id === id && envelope.data.status === status;
}
