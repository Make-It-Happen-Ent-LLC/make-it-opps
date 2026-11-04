'use client';

import { CheckCircle2, CircleAlert, FileUp } from 'lucide-react';
import { type FormEvent, useState } from 'react';
import type { AdminSnapshot } from '@/lib/domain';

export function DocumentUploader({
  bookings,
}: {
  bookings: AdminSnapshot['bookings'];
}) {
  const [working, setWorking] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    setMessage('');
    setError('');

    if (!form.checkValidity()) {
      setError('Choose a file before starting the protected upload.');
      form.querySelector<HTMLElement>(':invalid')?.focus();
      return;
    }

    setWorking(true);
    try {
      const response = await fetch('/api/files/upload', {
        method: 'POST',
        body: new FormData(form),
      });
      const data = await response.json() as { document?: { name?: string }; error?: string };
      if (!response.ok) throw new Error(data.error ?? 'Upload failed.');
      setMessage(`${data.document?.name ?? 'Document'} uploaded and permission-tagged.`);
      form.reset();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Upload failed.');
    } finally {
      setWorking(false);
    }
  };

  return (
    <form className="document-uploader" onSubmit={submit} noValidate>
      <div className="document-uploader-copy">
        <FileUp aria-hidden="true" />
        <div>
          <strong>Protected document delivery</strong>
          <span>Upload contracts, invoices, venue guides, riders, and planning files to role-checked R2 storage.</span>
        </div>
      </div>
      <div className="document-uploader-grid">
        <label>
          Booking
          <select name="bookingId" defaultValue="">
            <option value="">Staff-only file</option>
            {bookings.map((booking) => (
              <option key={booking.id} value={booking.id}>
                {booking.clientName} — {booking.eventDate}
              </option>
            ))}
          </select>
        </label>
        <label>
          Document type
          <select name="documentType" defaultValue="planning">
            <option value="planning">Planning</option>
            <option value="contract">Contract</option>
            <option value="invoice">Invoice / payment record</option>
            <option value="venue">Venue / production</option>
            <option value="rider">Technical rider</option>
            <option value="general">General</option>
          </select>
        </label>
        <label>
          Visibility
          <select name="visibility" defaultValue="client">
            <option value="staff">Staff only</option>
            <option value="client">Client, partner, or parent</option>
            <option value="planner">Planner</option>
            <option value="all">All portal members</option>
          </select>
        </label>
        <label className="document-file-field">
          File
          <input name="file" type="file" required />
        </label>
      </div>
      {message ? <div className="document-upload-status success" role="status"><CheckCircle2 aria-hidden="true" />{message}</div> : null}
      {error ? <div className="document-upload-status error" role="alert"><CircleAlert aria-hidden="true" />{error}</div> : null}
      <button className="admin-button" type="submit" disabled={working}>
        <FileUp aria-hidden="true" />
        {working ? 'Uploading…' : 'Upload protected file'}
      </button>
    </form>
  );
}
