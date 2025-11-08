export default function Logo(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-6 w-6"
      {...props}
    >
      <path d="M12 2a4.5 4.5 0 0 0-4.5 4.5c0 1.05.36 2.05.97 2.85L7 10.5h10l-1.47-1.15a4.5 4.5 0 0 0 .97-2.85A4.5 4.5 0 0 0 12 2Z" fill="hsl(var(--primary))"/>
      <path d="M12 22a4.5 4.5 0 0 0 4.5-4.5c0-1.05-.36-2.05-.97-2.85L17 13.5H7l1.47 1.15a4.5 4.5 0 0 0-.97 2.85A4.5 4.5 0 0 0 12 22Z" fill="hsl(var(--primary))" />
      <path d="M2 12a4.5 4.5 0 0 0 4.5 4.5c1.05 0 2.05-.36 2.85-.97L10.5 14v-4l-1.15-1.47A4.5 4.5 0 0 0 6.5 7.5 4.5 4.5 0 0 0 2 12Z" fill="hsl(var(--primary))" />
      <path d="M22 12a4.5 4.5 0 0 1-4.5 4.5c-1.05 0-2.05-.36-2.85-.97L13.5 14v-4l1.15-1.47A4.5 4.5 0 0 1 17.5 7.5 4.5 4.5 0 0 1 22 12Z" fill="hsl(var(--primary))" />
    </svg>
  );
}
