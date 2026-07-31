type NextSpanLogoMarkProps = {
  className?: string;
};

export function NextSpanLogoMark({ className }: NextSpanLogoMarkProps) {
  return (
    <svg
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden
    >
      <path
        d="M9 29V18.5"
        stroke="currentColor"
        strokeWidth="2.25"
        strokeLinecap="round"
      />
      <path
        d="M31 29V18.5"
        stroke="currentColor"
        strokeWidth="2.25"
        strokeLinecap="round"
      />
      <path
        d="M6.5 18.5L20 8.5L33.5 18.5"
        stroke="currentColor"
        strokeWidth="2.25"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M6.5 29H33.5"
        stroke="currentColor"
        strokeWidth="2.25"
        strokeLinecap="round"
      />
      <path
        d="M12.5 15.25H27.5"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        opacity="0.9"
      />
      <path
        d="M10.5 18.5H29.5"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        opacity="0.75"
      />
      <circle cx="29.5" cy="11.5" r="2.75" fill="currentColor" />
      <path
        d="M29.5 6.75V8.25M29.5 14.75V16.25M34.25 11.5H32.75M26.25 11.5H24.75M32.36 8.64L31.3 9.7M27.7 13.3L26.64 14.36M32.36 14.36L31.3 13.3M27.7 9.7L26.64 8.64"
        stroke="currentColor"
        strokeWidth="1.25"
        strokeLinecap="round"
        opacity="0.95"
      />
    </svg>
  );
}
