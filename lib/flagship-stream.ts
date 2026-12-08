/** Limit request size even when Content-Length is missing or wrong. */
export async function boundedText(request: Request, maxBytes = 4096) {
  if (Number(request.headers.get('content-length')) > maxBytes) throw new RangeError('Request too large');
  if (!request.body) return '';
  const reader = request.body.getReader();
  const decoder = new TextDecoder();
  let bytes = 0, result = '';
  try {
    for (;;) {
      const { value, done } = await reader.read();
      if (done) return result + decoder.decode();
      bytes += value.byteLength;
      if (bytes > maxBytes) { await reader.cancel(); throw new RangeError('Request too large'); }
      result += decoder.decode(value, { stream: true });
    }
  } finally { reader.releaseLock(); }
}

export function completionTextStream(body: ReadableStream<Uint8Array>) {
  const reader=body.getReader();
  const decoder=new TextDecoder();
  const encoder=new TextEncoder();
  let buffer='',sent=0;
  const maxChars=3000;
  return new ReadableStream<Uint8Array>({
    async pull(controller) {
      try {
        while(sent<maxChars){
          const newline=buffer.indexOf('\n');
          if(newline<0){
            const next=await reader.read();
            if(next.done){if(!buffer.trim()){controller.close();return;}buffer+=decoder.decode()+'\n';}
            else buffer+=decoder.decode(next.value,{stream:true});
            if(buffer.length>32768)throw Error('Malformed completion stream');
            continue;
          }
          const line=buffer.slice(0,newline).trim();
          buffer=buffer.slice(newline+1);
          if(!line.startsWith('data:'))continue;
          const data=line.slice(5).trim();
          if(data==='[DONE]'){await reader.cancel();controller.close();return;}
          const chunk=JSON.parse(data);
          if (chunk.error) throw Error('Completion unavailable');
          const text=chunk.choices?.[0]?.delta?.content;
          if(typeof text==='string'&&text.length){
            const clipped=text.slice(0,maxChars-sent);
            sent+=clipped.length;
            controller.enqueue(encoder.encode(clipped));
            return;
          }
        }
        await reader.cancel();
        controller.close();
      } catch(error) {
        void reader.cancel().catch(()=>{});
        controller.error(error);
      }
    },
    async cancel(){ await reader.cancel().catch(()=>{}); },
  });
}
