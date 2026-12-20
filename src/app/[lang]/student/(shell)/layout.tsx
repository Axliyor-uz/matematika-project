import { AreaLayout } from "@/components/teacher/area-layout";

/** Student area: the same frame as the teacher's, with the student's menu. */
export default function StudentLayout({ children }: LayoutProps<"/[lang]/student">) {
  return <AreaLayout role="student">{children}</AreaLayout>;
}
