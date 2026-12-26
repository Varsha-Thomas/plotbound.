import type { SVGProps } from "react";

type IconName = "arrow" | "bookmark" | "book" | "close" | "menu" | "check" | "spark" | "chevron" | "mic";

const paths: Record<IconName, React.ReactNode> = {
  arrow: <><path d="M4 12h15"/><path d="m13 6 6 6-6 6"/></>,
  bookmark: <path d="M6 4h12v16l-6-4-6 4V4Z"/>,
  book: <><path d="M12 6C9 3 5 3 2 5v15c3-2 7-2 10 0 3-2 7-2 10 0V5c-3-2-7-2-10 1Z"/><path d="M12 6v14"/></>,
  close: <path d="m6 6 12 12M18 6 6 18"/>,
  menu: <path d="M4 7h16M4 12h16M4 17h16"/>,
  check: <path d="m5 12 4 4L19 6"/>,
  spark: <path d="M12 2c0 6-4 10-10 10 6 0 10 4 10 10 0-6 4-10 10-10-6 0-10-4-10-10Z"/>,
  chevron: <path d="m9 5 7 7-7 7"/>,
  mic: <><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></>,
};

export function Icon({ name, ...props }: SVGProps<SVGSVGElement> & { name: IconName }) {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}>{paths[name]}</svg>;
}
