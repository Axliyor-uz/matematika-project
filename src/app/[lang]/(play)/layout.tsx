/**
 * Full-screen lessons, workbook exercises and games. They keep the light
 * textbook palette in every theme: `data-force-light` switches the dark
 * tokens off (see globals.css). `contents` keeps the layout unchanged.
 */
export default function PlayLayout({ children }: LayoutProps<"/[lang]">) {
  return (
    <div data-force-light className="contents">
      {children}
    </div>
  );
}
