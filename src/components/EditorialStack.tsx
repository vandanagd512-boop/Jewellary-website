import { useRef, type PointerEvent } from 'react';

export function EditorialStack() {
  const stackRef = useRef<HTMLDivElement>(null);

  const handlePointerMove = (e: PointerEvent<HTMLDivElement>) => {
    const inner = stackRef.current;
    if (!inner) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    inner.style.transform = `rotateY(${x * 30}deg) rotateX(${-y * 20}deg)`;
  };

  const handlePointerLeave = () => {
    if (stackRef.current) stackRef.current.style.transform = '';
  };

  return (
    <div
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className="h-[400px] [perspective:1000px] md:h-[500px]"
    >
      <div
        ref={stackRef}
        className="relative h-full w-full transition-transform duration-200 ease-out [transform-style:preserve-3d]"
      >
        <div
          className="absolute left-0 top-10 h-[68%] w-[56%] overflow-hidden border-[3px] border-[#e9b98f] shadow-[0_25px_50px_rgba(0,0,0,0.7)]"
          style={{ transform: 'translateZ(0px)' }}
        >
          <img
            src="/images/jewel-8.jpg"
            alt="Heritage bridal gold necklace showcase"
            className="h-full w-full object-cover"
          />
        </div>
        <div
          className="absolute right-0 top-0 h-[66%] w-[44%] overflow-hidden border-[3px] border-[#e9b98f] shadow-[0_25px_50px_rgba(0,0,0,0.7)]"
          style={{ transform: 'translateZ(90px)' }}
        >
          <img
            src="/images/jewel-1.jpg"
            alt="Emerald teardrop necklace set"
            className="h-full w-full object-cover"
          />
        </div>
        <div
          className="absolute bottom-0 left-[24%] h-[48%] w-[46%] overflow-hidden border-[3px] border-[#e9b98f] shadow-[0_25px_50px_rgba(0,0,0,0.7)]"
          style={{ transform: 'translateZ(180px)' }}
        >
          <img
            src="/images/jewel-3.jpg"
            alt="Mayura ruby jhumkas close-up"
            className="h-full w-full object-cover"
          />
        </div>
      </div>
    </div>
  );
}
