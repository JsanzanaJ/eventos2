'use client';

import { useState } from 'react';

export default function NewEventPage() {
  const [message, setMessage] = useState('');

  async function submit(formData: FormData) {
    const payload = Object.fromEntries(formData.entries());
    const res = await fetch('/api/events', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ...payload,
        startAt: new Date(String(payload.startAt)).toISOString(),
        endAt: new Date(String(payload.endAt)).toISOString(),
        lat: Number(payload.lat),
        lng: Number(payload.lng),
        priceAmount: payload.priceAmount ? Number(payload.priceAmount) : null,
      }),
    });
    setMessage(res.ok ? 'Evento creado en estado pendiente.' : 'No se pudo crear el evento.');
  }

  return (
    <form action={submit} className="space-y-2 rounded border bg-white p-4">
      <h1 className="text-xl font-semibold">Crear evento</h1>
      <input name="title" className="w-full rounded border p-2" placeholder="Título" required />
      <textarea name="description" className="w-full rounded border p-2" placeholder="Descripción" required />
      <input name="category" className="w-full rounded border p-2" placeholder="Categoría" required />
      <input name="startAt" className="w-full rounded border p-2" type="datetime-local" required />
      <input name="endAt" className="w-full rounded border p-2" type="datetime-local" required />
      <select name="priceType" className="w-full rounded border p-2">
        <option value="FREE">Gratis</option>
        <option value="PAID">Pagado</option>
      </select>
      <input name="priceAmount" className="w-full rounded border p-2" placeholder="Precio" />
      <input name="address" className="w-full rounded border p-2" placeholder="Dirección" required />
      <input name="lat" className="w-full rounded border p-2" placeholder="Lat" required />
      <input name="lng" className="w-full rounded border p-2" placeholder="Lng" required />
      <input name="organizerName" className="w-full rounded border p-2" placeholder="Organizador" required />
      <button className="rounded bg-blue-600 px-3 py-2 text-white" type="submit">
        Publicar
      </button>
      <p className="text-sm">{message}</p>
    </form>
  );
}
