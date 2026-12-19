"use client";

import Link from "next/link";
import { useId, useState, useSyncExternalStore } from "react";
import {
  ArrowRightIcon,
  CaretLeftIcon,
  CheckIcon,
  InfoIcon,
  PlusIcon,
  TrashIcon,
  UserPlusIcon,
  UsersThreeIcon,
  XIcon,
} from "@phosphor-icons/react";
import type { Band } from "@/content/education";
import { cn } from "@/lib/cn";

/*
 * "My classes": the teacher's classes, their student lists and the topics
 * already covered. There are no accounts yet, so everything is kept in this
 * browser (localStorage) — and the page says so.
 */

export type ClassTopic = { slug: string; title: string; chapter: string; href: string };
export type ClassGrade = { n: number; label: string; band: Band; topics: ClassTopic[] };

type Student = { id: string; name: string };
type ClassRoom = { id: string; name: string; grade: number; students: Student[]; done: string[] };

export type ClassesLabels = {
  title: string;
  text: string;
  local: string;
  add: string;
  name: string;
  namePlaceholder: string;
  grade: string;
  create: string;
  cancel: string;
  emptyTitle: string;
  emptyText: string;
  students: string;
  studentsCount: string;
  addStudent: string;
  studentPlaceholder: string;
  noStudents: string;
  remove: string;
  topics: string;
  covered: string;
  markDone: string;
  noTopics: string;
  open: string;
  back: string;
  deleteClass: string;
  confirmDelete: string;
};

/* Store ------------------------------------------------------------------ */

const KEY = "teacher-classes";
const EMPTY: ClassRoom[] = [];
let cache: ClassRoom[] | null = null;
const listeners = new Set<() => void>();

function read(): ClassRoom[] {
  if (cache) return cache;
  try {
    const parsed = JSON.parse(localStorage.getItem(KEY) ?? "[]");
    cache = Array.isArray(parsed) ? parsed : [];
  } catch {
    cache = [];
  }
  return cache!;
}

function write(next: ClassRoom[]) {
  cache = next;
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    /* kept in memory for this visit */
  }
  listeners.forEach((l) => l());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  const onStorage = (e: StorageEvent) => {
    if (e.key !== KEY) return;
    cache = null;
    listener();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

const noop = () => () => {};
const uid = () => (typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID() : String(Date.now() + Math.random()));
const fill = (template: string, values: Record<string, string | number>) =>
  template.replace(/\{(\w+)\}/g, (_, k: string) => String(values[k] ?? ""));

const bandTone: Record<Band, { soft: string; ink: string; bar: string }> = {
  primary: { soft: "bg-warm-soft", ink: "text-warm-ink", bar: "bg-warm" },
  lower: { soft: "bg-school-soft", ink: "text-school-ink", bar: "bg-school" },
  upper: { soft: "bg-uni-soft", ink: "text-uni-ink", bar: "bg-uni" },
};

const input =
  "h-11 w-full rounded-xl bg-surface px-3.5 text-[15px] text-ink ring-1 ring-line transition-shadow outline-none placeholder:text-ink-4 focus:ring-2 focus:ring-brand/60";
const primary =
  "inline-flex h-11 items-center justify-center gap-2 rounded-full bg-brand px-5 text-[15px] font-semibold text-on-brand transition-colors hover:bg-brand-hover disabled:opacity-50";
const ghost =
  "inline-flex h-11 items-center justify-center gap-2 rounded-full px-4 text-[15px] font-semibold text-ink-2 ring-1 ring-line transition-colors hover:bg-sunken hover:text-ink";

/* UI --------------------------------------------------------------------- */

function Meter({ done, total, bar, label }: { done: number; total: number; bar: string; label: string }) {
  const pct = total ? Math.round((done / total) * 100) : 0;
  return (
    <div>
      <div className="flex items-baseline justify-between gap-3 text-[13px] text-ink-3">
        <span>{label}</span>
        <span className="font-semibold text-ink tabular-nums">{pct}%</span>
      </div>
      <div
        role="meter"
        aria-valuemin={0}
        aria-valuemax={total}
        aria-valuenow={done}
        aria-label={label}
        className="mt-1.5 h-2 overflow-hidden rounded-full bg-sunken"
      >
        <span
          className={cn("block h-full rounded-full transition-[width] duration-500 ease-(--ease-out-quart)", bar)}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}

function AddClassForm({
  grades,
  labels,
  onCreate,
  onCancel,
}: {
  grades: ClassGrade[];
  labels: ClassesLabels;
  onCreate: (name: string, grade: number) => void;
  onCancel: () => void;
}) {
  const id = useId();
  const [name, setName] = useState("");
  const [grade, setGrade] = useState(grades.find((g) => g.topics.length)?.n ?? 1);

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (name.trim()) onCreate(name.trim(), grade);
      }}
      className="animate-rise rounded-[1.5rem] bg-surface p-5 shadow-card ring-1 ring-line motion-reduce:animate-none sm:p-6"
    >
      <div className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_12rem]">
        <label htmlFor={`${id}-name`} className="grid gap-1.5">
          <span className="text-sm font-semibold text-ink">{labels.name}</span>
          <input
            id={`${id}-name`}
            autoFocus
            value={name}
            maxLength={40}
            onChange={(e) => setName(e.target.value)}
            placeholder={labels.namePlaceholder}
            className={input}
          />
        </label>
        <label htmlFor={`${id}-grade`} className="grid gap-1.5">
          <span className="text-sm font-semibold text-ink">{labels.grade}</span>
          <select id={`${id}-grade`} value={grade} onChange={(e) => setGrade(Number(e.target.value))} className={input}>
            {grades.map((g) => (
              <option key={g.n} value={g.n}>
                {g.label}
              </option>
            ))}
          </select>
        </label>
      </div>
      <div className="mt-5 flex flex-wrap justify-end gap-2">
        <button type="button" onClick={onCancel} className={ghost}>
          {labels.cancel}
        </button>
        <button type="submit" disabled={!name.trim()} className={primary}>
          <PlusIcon size={18} weight="bold" />
          {labels.create}
        </button>
      </div>
    </form>
  );
}

function ClassDetail({
  room,
  grade,
  labels,
  onBack,
}: {
  room: ClassRoom;
  grade: ClassGrade;
  labels: ClassesLabels;
  onBack: () => void;
}) {
  const id = useId();
  const [student, setStudent] = useState("");
  const tone = bandTone[grade.band];
  const done = room.done.filter((slug) => grade.topics.some((t) => t.slug === slug)).length;
  const chapters = grade.topics.reduce<{ title: string; topics: ClassTopic[] }[]>((acc, topic) => {
    const last = acc[acc.length - 1];
    if (last && last.title === topic.chapter) last.topics.push(topic);
    else acc.push({ title: topic.chapter, topics: [topic] });
    return acc;
  }, []);

  // Always start from the stored class, so quick successive changes never overwrite each other.
  const update = (change: (c: ClassRoom) => Partial<ClassRoom>) =>
    write(read().map((c) => (c.id === room.id ? { ...c, ...change(c) } : c)));

  const addStudent = () => {
    const name = student.trim();
    if (!name) return;
    update((c) => ({ students: [...c.students, { id: uid(), name }] }));
    setStudent("");
  };

  const toggle = (slug: string) =>
    update((c) => ({ done: c.done.includes(slug) ? c.done.filter((s) => s !== slug) : [...c.done, slug] }));

  const remove = () => {
    if (!window.confirm(fill(labels.confirmDelete, { name: room.name }))) return;
    write(read().filter((c) => c.id !== room.id));
    onBack();
  };

  return (
    <div className="space-y-6">
      <button
        type="button"
        onClick={onBack}
        className="-ml-2 inline-flex h-9 items-center gap-1.5 rounded-full px-2 text-sm font-semibold text-ink-3 transition-colors hover:text-brand"
      >
        <CaretLeftIcon size={16} weight="bold" />
        {labels.back}
      </button>

      <header className="flex animate-rise flex-wrap items-center gap-4 motion-reduce:animate-none sm:gap-5">
        <span className={cn("grid size-14 shrink-0 place-items-center rounded-2xl text-2xl font-semibold tabular-nums", tone.soft, tone.ink)}>
          {grade.n}
        </span>
        <div className="min-w-0 flex-1">
          <h1 className="truncate text-[clamp(1.75rem,1.4rem+1.2vw,2.25rem)] leading-tight font-semibold tracking-[-0.028em] text-ink">
            {room.name}
          </h1>
          <p className="mt-0.5 text-[15px] text-ink-3">
            {grade.label} · {fill(labels.studentsCount, { n: room.students.length })}
          </p>
        </div>
        <button
          type="button"
          onClick={remove}
          className="inline-flex h-10 items-center gap-2 rounded-full px-4 text-sm font-semibold text-ink-3 ring-1 ring-line transition-colors hover:bg-warm-soft hover:text-warm-ink hover:ring-warm/30"
        >
          <TrashIcon size={16} />
          {labels.deleteClass}
        </button>
      </header>

      <div className="grid gap-6 xl:grid-cols-[22rem_minmax(0,1fr)]">
        {/* Students */}
        <section aria-labelledby={`${id}-students`} className="self-start rounded-[1.5rem] bg-surface p-5 shadow-card ring-1 ring-line sm:p-6">
          <h2 id={`${id}-students`} className="flex items-center justify-between text-lg font-semibold tracking-tight text-ink">
            {labels.students}
            <span className="text-sm font-medium text-ink-3 tabular-nums">{room.students.length}</span>
          </h2>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              addStudent();
            }}
            className="mt-4 flex gap-2"
          >
            <label htmlFor={`${id}-student`} className="sr-only">
              {labels.studentPlaceholder}
            </label>
            <input
              id={`${id}-student`}
              value={student}
              maxLength={60}
              onChange={(e) => setStudent(e.target.value)}
              placeholder={labels.studentPlaceholder}
              className={input}
            />
            <button type="submit" disabled={!student.trim()} aria-label={labels.addStudent} className={cn(primary, "w-11 shrink-0 px-0")}>
              <UserPlusIcon size={19} weight="bold" />
            </button>
          </form>

          {room.students.length ? (
            <ol className="mt-4 divide-y divide-line">
              {room.students.map((s, i) => (
                <li key={s.id} className="group flex items-center gap-3 py-2.5">
                  <span className="w-6 text-right text-[13px] font-semibold text-ink-4 tabular-nums">{i + 1}</span>
                  <span className="min-w-0 flex-1 truncate text-[15px] text-ink">{s.name}</span>
                  <button
                    type="button"
                    onClick={() => update((c) => ({ students: c.students.filter((x) => x.id !== s.id) }))}
                    aria-label={`${labels.remove}: ${s.name}`}
                    className="grid size-8 place-items-center rounded-full text-ink-4 transition-colors hover:bg-sunken hover:text-ink sm:opacity-0 sm:group-hover:opacity-100 sm:focus-visible:opacity-100"
                  >
                    <XIcon size={15} weight="bold" />
                  </button>
                </li>
              ))}
            </ol>
          ) : (
            <p className="mt-4 rounded-xl bg-paper px-4 py-5 text-center text-sm text-ink-3">{labels.noStudents}</p>
          )}
        </section>

        {/* Topics */}
        <section aria-labelledby={`${id}-topics`} className="rounded-[1.5rem] bg-surface p-5 shadow-card ring-1 ring-line sm:p-6">
          <h2 id={`${id}-topics`} className="text-lg font-semibold tracking-tight text-ink">
            {labels.topics}
          </h2>
          {grade.topics.length ? (
            <>
              <div className="mt-4">
                <Meter done={done} total={grade.topics.length} bar={tone.bar} label={fill(labels.covered, { done, total: grade.topics.length })} />
              </div>
              <div className="mt-5 space-y-5">
                {chapters.map((chapter) => (
                  <div key={chapter.title}>
                    <h3 className="text-[13px] font-semibold tracking-[0.06em] text-ink-3 uppercase">{chapter.title}</h3>
                    <ul className="mt-2 divide-y divide-line rounded-2xl ring-1 ring-line">
                      {chapter.topics.map((topic) => {
                        const checked = room.done.includes(topic.slug);
                        return (
                          <li key={topic.slug} className="flex items-center gap-3 px-3 py-2.5 sm:px-4">
                            <button
                              type="button"
                              role="checkbox"
                              aria-checked={checked}
                              aria-label={`${labels.markDone}: ${topic.title}`}
                              onClick={() => toggle(topic.slug)}
                              className={cn(
                                "grid size-6 shrink-0 place-items-center rounded-md ring-1 transition-colors",
                                checked ? "bg-brand text-on-brand ring-brand" : "bg-surface text-transparent ring-line-strong hover:ring-brand",
                              )}
                            >
                              <CheckIcon size={14} weight="bold" />
                            </button>
                            <span className={cn("min-w-0 flex-1 text-[15px] leading-snug", checked ? "text-ink-3 line-through decoration-ink-4" : "text-ink")}>
                              {topic.title}
                            </span>
                            <Link
                              href={topic.href}
                              className="inline-flex h-8 shrink-0 items-center gap-1 rounded-full px-3 text-[13px] font-semibold text-brand transition-colors hover:bg-brand-tint"
                            >
                              {labels.open}
                              <ArrowRightIcon size={13} weight="bold" />
                            </Link>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <p className="mt-4 rounded-xl bg-paper px-4 py-5 text-center text-sm text-ink-3">{labels.noTopics}</p>
          )}
        </section>
      </div>
    </div>
  );
}

export function TeacherClasses({ grades, labels }: { grades: ClassGrade[]; labels: ClassesLabels }) {
  const classes = useSyncExternalStore(subscribe, read, () => EMPTY);
  const hydrated = useSyncExternalStore(noop, () => true, () => false);
  const [adding, setAdding] = useState(false);
  const [selected, setSelected] = useState<string | null>(null);
  const gradeOf = (n: number) => grades.find((g) => g.n === n) ?? grades[0];

  const room = classes.find((c) => c.id === selected);
  if (room) return <ClassDetail room={room} grade={gradeOf(room.grade)} labels={labels} onBack={() => setSelected(null)} />;

  return (
    <div className="space-y-8">
      <header className="flex animate-rise flex-wrap items-start gap-4 motion-reduce:animate-none sm:gap-5">
        <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-brand-soft text-brand-ink sm:size-14">
          <UsersThreeIcon size={26} weight="duotone" />
        </span>
        <div className="min-w-0 flex-1">
          <h1 className="text-[clamp(1.75rem,1.4rem+1.2vw,2.25rem)] leading-tight font-semibold tracking-[-0.028em] text-ink">{labels.title}</h1>
          <p className="mt-1.5 max-w-2xl text-[15px] leading-relaxed text-pretty text-ink-2">{labels.text}</p>
          <p className="mt-2 flex items-center gap-1.5 text-[13px] text-ink-3">
            <InfoIcon size={15} />
            {labels.local}
          </p>
        </div>
        {!adding && classes.length > 0 && (
          <button type="button" onClick={() => setAdding(true)} className={primary}>
            <PlusIcon size={18} weight="bold" />
            {labels.add}
          </button>
        )}
      </header>

      {adding && (
        <AddClassForm
          grades={grades}
          labels={labels}
          onCancel={() => setAdding(false)}
          onCreate={(name, grade) => {
            const room: ClassRoom = { id: uid(), name, grade, students: [], done: [] };
            write([...read(), room]);
            setAdding(false);
          }}
        />
      )}

      {!hydrated ? (
        <div aria-hidden="true" className="h-48 animate-pulse rounded-[1.5rem] bg-sunken" />
      ) : classes.length === 0 && !adding ? (
        <div className="flex flex-col items-center rounded-[1.75rem] border-2 border-dashed border-line px-6 py-14 text-center">
          <span className="grid size-16 place-items-center rounded-2xl bg-brand-tint text-brand">
            <UsersThreeIcon size={32} weight="duotone" />
          </span>
          <h2 className="mt-5 text-xl font-semibold tracking-tight text-ink">{labels.emptyTitle}</h2>
          <p className="mt-1.5 max-w-sm text-[15px] text-pretty text-ink-3">{labels.emptyText}</p>
          <button type="button" onClick={() => setAdding(true)} className={cn(primary, "mt-6")}>
            <PlusIcon size={18} weight="bold" />
            {labels.add}
          </button>
        </div>
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {classes.map((c, i) => {
            const g = gradeOf(c.grade);
            const tone = bandTone[g.band];
            const done = c.done.filter((slug) => g.topics.some((t) => t.slug === slug)).length;
            return (
              <li key={c.id} className="animate-rise motion-reduce:animate-none" style={{ animationDelay: `${i * 50}ms` }}>
                <button
                  type="button"
                  onClick={() => setSelected(c.id)}
                  className="group flex h-full w-full flex-col rounded-[1.5rem] bg-surface p-5 text-left shadow-card ring-1 ring-line transition-shadow duration-300 hover:shadow-card-hover"
                >
                  <div className="flex items-center gap-4">
                    <span className={cn("grid size-12 shrink-0 place-items-center rounded-xl text-xl font-semibold tabular-nums", tone.soft, tone.ink)}>
                      {g.n}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-lg font-semibold tracking-tight text-ink">{c.name}</span>
                      <span className="block text-[13px] text-ink-3">
                        {g.label} · {fill(labels.studentsCount, { n: c.students.length })}
                      </span>
                    </span>
                    <ArrowRightIcon size={18} weight="bold" className="text-ink-4 transition-[color,transform] group-hover:translate-x-0.5 group-hover:text-brand" />
                  </div>
                  <div className="mt-5">
                    {g.topics.length ? (
                      <Meter done={done} total={g.topics.length} bar={tone.bar} label={fill(labels.covered, { done, total: g.topics.length })} />
                    ) : (
                      <p className="text-[13px] text-ink-3">{labels.noTopics}</p>
                    )}
                  </div>
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
