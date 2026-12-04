'use client';

import { useEffect, useRef, useState } from 'react';
import { Button } from '@ui-sdk/react/button';
import { bookingPath, voiceBookingAction, type VoiceBookingAction } from '@/lib/voice-booking-actions';
import type { HeroScene } from '@/lib/djys-hero-scenes';

type State = 'idle' | 'permission' | 'recording' | 'processing';
export function VoiceBookingPreview({ onScene }: { onScene: (scene: HeroScene) => void }) {
  const [open, setOpen] = useState(false);
  const [state, setState] = useState<State>('idle');
  const [message, setMessage] = useState('');
  const [audio, setAudio] = useState<string | null>(null);
  const [booking, setBooking] = useState<string | null>(null);
  const recorder = useRef<MediaRecorder | null>(null);
  const stream = useRef<MediaStream | null>(null);
  const pending = useRef<AbortController | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const generation = useRef(0);

  function clean() {
    generation.current++;
    clearTimeout(timer.current);
    if (recorder.current?.state === 'recording') recorder.current.stop();
    recorder.current = null;
    stream.current?.getTracks().forEach(track => track.stop());
    stream.current = null;
    pending.current?.abort();
    pending.current = null;
  }
  useEffect(() => clean, []);
  function apply(action: VoiceBookingAction) {
    if (action.type === 'choose_scene') onScene(action.scene);
    else setBooking(bookingPath(action.event));
  }
  async function start() {
    const token = ++generation.current;
    setAudio(null); setBooking(null); setMessage(''); setState('permission');
    try {
      if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') throw new Error('unsupported');
      const mime = ['audio/webm;codecs=opus', 'audio/mp4', 'audio/ogg;codecs=opus'].find(x => MediaRecorder.isTypeSupported(x));
      if (!mime) throw new Error('unsupported');
      const mic = await navigator.mediaDevices.getUserMedia({ audio: true });
      if (generation.current !== token) { mic.getTracks().forEach(track => track.stop()); return; }
      stream.current = mic;
      const capture = new MediaRecorder(mic, { mimeType: mime, audioBitsPerSecond: 32_000 });
      recorder.current = capture;
      const chunks: BlobPart[] = [];
      capture.ondataavailable = event => { if (event.data.size) chunks.push(event.data); };
      capture.onstop = async () => {
        clearTimeout(timer.current);
        mic.getTracks().forEach(track => track.stop());
        if (generation.current !== token) return;
        stream.current = null; recorder.current = null;
        setState('processing');
        const controller = new AbortController();
        pending.current = controller;
        try {
          const blob = new Blob(chunks, { type: mime });
          const response = await fetch('/api/voice-booking', { method: 'POST', body: blob, signal: controller.signal });
          const result: unknown = await response.json();
          if (!response.ok || !result || typeof result !== 'object') throw new Error('voice unavailable');
          if (generation.current !== token) return;
          const parsed = voiceBookingAction.safeParse('action' in result ? result.action : null);
          if (parsed.success) apply(parsed.data);
          setMessage('message' in result && typeof result.message === 'string' ? result.message : 'Choose an event or use the booking form.');
          if ('audio' in result && typeof result.audio === 'string') setAudio('data:audio/mpeg;base64,' + result.audio);
        } catch {
          if (generation.current === token) setMessage('Voice couldn’t finish. The booking form still works.');
        } finally {
          if (generation.current === token) { pending.current = null; setState('idle'); }
        }
      };
      capture.start(); setState('recording');
      timer.current = setTimeout(() => { if (capture.state === 'recording') capture.stop(); }, 12_000);
    } catch {
      if (generation.current === token) { clean(); setMessage('Microphone unavailable. You can still use the booking form.'); setState('idle'); }
    }
  }
  if (!open) return <Button type="button" onClick={() => setOpen(true)}>Try voice booking</Button>;
  return <div className="mh-voice-preview" aria-label="Voice booking preview">
    <p>AI voice preview. Your short clip is processed through Vercel AI Gateway. Don’t say contact or payment details.</p>
    {state === 'recording'
      ? <Button type="button" onClick={() => recorder.current?.stop()}>Stop and send clip</Button>
      : <Button type="button" disabled={state !== 'idle'} onClick={() => void start()}>Record a request</Button>}
    <Button type="button" onClick={() => { clean(); setOpen(false); setState('idle'); setMessage(''); setAudio(null); setBooking(null); }}>Close voice</Button>
    <p role="status">{state === 'permission' ? 'Waiting for microphone permission.' : state === 'recording' ? 'Recording up to 12 seconds.' : state === 'processing' ? 'Finding your scene or booking path.' : message}</p>
    {audio && <audio controls aria-label="Play AI voice response" src={audio} />}
    <a href={booking ?? '/booking'}>{booking ? 'Open the selected booking form' : 'Use the regular booking form'}</a>
  </div>;
}
