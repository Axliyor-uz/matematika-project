import { AreaLayout } from "@/components/teacher/area-layout";

/** Teacher area: its own frame (fixed sidebar + mini top bar), not the site header. */
export default function TeacherLayout({ children }: LayoutProps<"/[lang]/teacher">) {
  return <AreaLayout role="teacher">{children}</AreaLayout>;
}
