
import Image from 'next/image';
import Link from 'next/link';

export function Brand({
  href = '/',
  inverse = false,
}: {
  href?: string;
  inverse?: boolean;
}) {
  return (
    <Link
      href={href}
      className={
        'inline-flex items-center gap-2 font-extrabold leading-tight ' +
        (inverse ? 'text-white focus-visible:outline-white' : 'text-navy')
      }
    >
      <Image
        src="/logo.png"
        alt="Surreil Logistics"
        width={180}
        height={50}
        priority
        className="h-16 w-auto object-contain"
      />
    </Link>
  );
}
