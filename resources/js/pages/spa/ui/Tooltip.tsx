import React from 'react';

type Props = { content: React.ReactNode; children: React.ReactNode };
export default function Tooltip({ content, children }: Props) {
  const [open, setOpen] = React.useState(false);
  const [show, setShow] = React.useState(false);
  React.useEffect(() => {
    if (open) {
      const t = setTimeout(() => setShow(true), 10);
      return () => clearTimeout(t);
    } else {
      setShow(false);
    }
  }, [open]);
  return (
    <span className="relative inline-block" onMouseEnter={() => setOpen(true)} onMouseLeave={() => setOpen(false)}>
      {children}
      {open && (
        <span className={`absolute z-[95] -top-2 left-1/2 -translate-x-1/2 -translate-y-full whitespace-nowrap bg-black text-white text-xs rounded px-2 py-1 shadow transition-all duration-150 ${show ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-1'}`}>
          {content}
        </span>
      )}
    </span>
  );
}
