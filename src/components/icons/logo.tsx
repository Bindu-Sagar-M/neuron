export default function Logo(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-6 w-6"
      {...props}
    >
      <rect width="18" height="18" x="3" y="3" rx="2" fill="hsl(var(--primary))" />
      <path
        d="M9 8v8m-3-4h6"
        stroke="hsl(var(--primary-foreground))"
        strokeWidth="2"
      />
      <path
        d="M15 8v8h3"
        stroke="hsl(var(--primary-foreground))"
        strokeWidth="2"
      />
    </svg>
  );
}
