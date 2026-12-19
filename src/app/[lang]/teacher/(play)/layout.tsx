/**
 * Full-screen lessons, exercises and games opened from the teacher area: the
 * same players as the public catalogue, but "back" returns to the teacher
 * pages. They keep the light textbook palette (`data-force-light`).
 */
export default function TeacherPlayLayout({ children }: LayoutProps<"/[lang]/teacher">) {
  return (
    <div data-force-light className="contents">
      {children}
    </div>
  );
}
