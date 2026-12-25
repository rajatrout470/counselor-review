/** Initials in a circle. Decorative: the full name is always beside it. */
export function Avatar({ name, large = false }: { name: string; large?: boolean }) {
  const words = name.split(/\s+/).filter(Boolean);
  const initials = [words[0], words.length > 1 ? words.at(-1) : undefined]
    .map((word) => (word ? [...word][0].toUpperCase() : ""))
    .join("");
  return (
    <span
      aria-hidden="true"
      className={`flex flex-none items-center justify-center rounded-full bg-[#dcebe3] font-medium text-forest ${
        large ? "size-16 text-xl max-md:size-12 max-md:text-base" : "size-9 text-[13px]"
      }`}
    >
      {initials}
    </span>
  );
}
