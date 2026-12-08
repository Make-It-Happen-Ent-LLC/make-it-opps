export type LayoutShiftSample = { startTime: number; value: number; hadRecentInput: boolean };

// Largest session window: at most five seconds, with less than a second between shifts.
export function shiftWindow(samples: LayoutShiftSample[]) {
  let high=0,sum=0,start=0,last=0,seen=false;
  for(const e of [...samples].sort((a,b)=>a.startTime-b.startTime)){
    if(e.hadRecentInput||!Number.isFinite(e.value)||e.value<0)continue;
    if(!seen||e.startTime-last>=1000||e.startTime-start>=5000){ start=e.startTime; sum=0; }
    sum+=e.value;
    high=Math.max(high,sum);
    last=e.startTime;
    seen=true;
  }
  return high;
}
