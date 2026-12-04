'use client';

import Image from 'next/image';
import { LazyMotion, domAnimation } from 'motion/react';
import * as m from 'motion/react-m';

/** One decorative still, never two live videos. Booking and controls stay mounted. */
export function RoomCutTransition({ poster, position, cut, onComplete }: {
  poster: string; position: string; cut: number; onComplete: (cut: number) => void;
}) {
  return <LazyMotion features={domAnimation}>
    <m.div className="mh-room-cut-layer" aria-hidden="true"
      initial={{ clipPath: 'inset(0 0% 0 0)', opacity: .98 }}
      animate={{ clipPath: 'inset(0 0% 0 100%)', opacity: 0 }}
      transition={{ duration: .29, ease: [.76, 0, .24, 1] }}
      onAnimationComplete={() => onComplete(cut)}>
      <Image src={poster} alt="" fill sizes="100vw" unoptimized style={{objectFit:'cover', objectPosition:position}}/>
    </m.div>
  </LazyMotion>;
}
