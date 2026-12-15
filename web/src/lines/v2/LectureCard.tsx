import { useEffect, useState } from "react";
import { Button, Card } from "../../components/ui";
import { loadLecture, type Lecture } from "./lecture";

export type { Lecture } from "./lecture";

export function LectureCard({ unitNo, onDone, doneLabel = "学完了，去练一练" }: { unitNo: number; onDone: () => void | Promise<boolean>; doneLabel?: string }) {
  const [lecture, setLecture] = useState<Lecture | null>(null);
  const [attempt, setAttempt] = useState(0);
  const [failed, setFailed] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveFailed, setSaveFailed] = useState(false);

  useEffect(() => {
    let cancelled = false;
    setLecture(null);
    setFailed(false);
    setShown(1);
    setSaveFailed(false);
    void loadLecture(unitNo).then(data => {
      if (cancelled) return;
      setLecture(data);
      setFailed(!data);
    }).catch(() => { if (!cancelled) setFailed(true); });
    return () => { cancelled = true; };
  }, [unitNo, attempt]);

  async function finish() {
    if (saving) return;
    setSaving(true);
    setSaveFailed(false);
    try {
      if (await onDone() === false) setSaveFailed(true);
    } catch {
      setSaveFailed(true);
    } finally {
      setSaving(false);
    }
  }

  // 一节一节往下看（像多邻国的小步子），不一次铺一大段；重看时直接全部展开。
  const total = lecture?.sections.length ?? 0;
  const [shown, setShown] = useState(1);
  const review = doneLabel === "看完了";
  const visible = review ? total : Math.min(shown, total);
  const last = visible >= total;
  const tag = lecture?.label && lecture.label !== "AI 整理，可以改" ? lecture.label : "";

  return (
    <Card aria-label={`第 ${unitNo} 讲`} className="lecture-card card-read">
      <header className="lecture-head">
        <div className="head-meta">
          <span>第 {unitNo} 讲{tag ? ` · ${tag}` : ""}</span>
          {total > 0 && !review && <span className="head-count">第 {visible} / {total} 节</span>}
        </div>
        <h3>{lecture?.title ?? (failed ? "这讲暂时没加载出来" : "小满正在准备这一讲…")}</h3>
        {total > 0 && !review && (
          <div className="quiz-progress" aria-hidden="true"><span style={{ width: `${(visible / total) * 100}%` }} /></div>
        )}
      </header>
      {!lecture && !failed && <p role="status" className="aux">大概要十几秒，稍等一下。</p>}
      {failed && <>
        <p role="alert" className="aux">学习进度没有变化，可以重新加载。</p>
        <div className="btns"><Button onClick={() => setAttempt(n => n + 1)}>重新加载</Button>
          {review && <Button onClick={() => void onDone()}>关闭</Button>}
        </div>
      </>}
      {lecture && (
        <>
          {lecture.sections.slice(0, visible).map((section) => (
            <section key={section.heading} className="lecture-section">
              <h4>{section.heading}</h4>
              <p>{section.content}</p>
              {section.example && <p className="lecture-example"><strong>例</strong>{section.example}</p>}
            </section>
          ))}
          {saveFailed && <p role="alert" className="aux">还没确认进度已保存，请重试。</p>}
          <div className="btns">
            {last
              ? <Button variant="primary" disabled={saving} onClick={() => void finish()}>{saving ? "正在保存…" : saveFailed ? "重新保存" : doneLabel}</Button>
              : <Button variant="primary" onClick={() => setShown((n) => n + 1)}>下一节（{visible + 1} / {total}）</Button>}
          </div>
        </>
      )}
    </Card>
  );
}
