"use client";

/** Prints the page with a body class so print CSS can keep a single sheet. */
export function PrintSectionButton({ bodyClass, label }: { bodyClass: string; label: string }) {
  return (
    <button
      type="button"
      className="btn btn-ink no-print"
      onClick={() => {
        document.body.classList.add(bodyClass);
        window.addEventListener(
          "afterprint",
          () => {
            document.body.classList.remove(bodyClass);
          },
          { once: true },
        );
        window.print();
      }}
    >
      {label}
    </button>
  );
}
