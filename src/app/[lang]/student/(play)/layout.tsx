/**
 * Full-screen lessons, exercises and games opened from the student area: the
 * same players as the public catalogue, but "back" returns to the student
 * pages. They keep the light textbook palette (`data-force-light`).
 */
export default function StudentPlayLayout({ children }: LayoutProps<"/[lang]/student">) {
  return (
    <div data-force-light className="contents">
      {children}
    </div>
  );
}
