"use client";

export function HundredPrintButton({
  sheet,
  label,
}: {
  sheet: "checklist" | "k2" | "upper" | "grid";
  label: string;
}) {
  return (
    <button
      type="button"
      className="btn btn-outline no-print"
      onClick={() => {
        document.body.dataset.hundredPrint = sheet;
        const clear = () => {
          delete document.body.dataset.hundredPrint;
          window.removeEventListener("afterprint", clear);
        };
        window.addEventListener("afterprint", clear);
        window.print();
      }}
    >
      {label}
    </button>
  );
}
