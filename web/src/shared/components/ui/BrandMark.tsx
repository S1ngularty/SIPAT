type BrandMarkProps = {
  className?: string;
};

export function BrandMark({ className = "" }: BrandMarkProps) {
  return (
    <img
      src="/no-background-logo.png"
      alt="SIPAT"
      className={`${className} h-10 w-auto object-contain`}
    />
  );
}
