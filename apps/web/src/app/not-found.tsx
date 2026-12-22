import { ButtonLink } from "@/components/button";

export default function NotFound() {
  return (
    <div className="wrap py-24">
      <h1 className="display text-5xl sm:text-7xl">There's no page here</h1>
      <p className="mt-6 mb-10 text-xl">The link may be old, or the address may have a typo.</p>
      <ButtonLink href="/">Go to the homepage</ButtonLink>
    </div>
  );
}
