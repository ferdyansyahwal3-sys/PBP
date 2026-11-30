import Image from "next/image";
import Link from "next/link";

export function Logo({ tinggi, className = "" }: { tinggi: number; className?: string }) {
  return (
    <Link href="/" aria-label="Presiden Ball Phyton, beranda" className={`flex ${className}`}>
      <Image src="/brand/logo-pbp.webp" alt="PBP" width={256} height={86} priority style={{ height: tinggi, width: "auto" }} />
    </Link>
  );
}
