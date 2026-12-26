/**
 * Plain Save link. Pinterest's button script is not loaded.
 */
export function PinterestSave({ href }: { href: string }) {
  return (
    <a className="pinterest-save" href={href} target="_blank" rel="noopener noreferrer">
      Save to Pinterest
    </a>
  );
}
