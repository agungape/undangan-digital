import React, { useEffect, useState } from 'react';
import QRCode from 'qrcode';

interface QrCodeLocationProps {
  url: string;
  venueName: string;
}

export const QrCodeLocation: React.FC<QrCodeLocationProps> = ({ url, venueName }) => {
  const [qrDataUrl, setQrDataUrl] = useState<string>('');

  useEffect(() => {
    let active = true;
    const targetUrl = url?.trim() || 'https://maps.google.com';
    QRCode.toDataURL(targetUrl, {
      width: 220,
      margin: 1,
      color: {
        dark: '#2D2022',
        light: '#FFFFFF',
      },
    })
      .then((dataUrl) => {
        if (active) setQrDataUrl(dataUrl);
      })
      .catch(() => {
        if (active) setQrDataUrl('');
      });

    return () => {
      active = false;
    };
  }, [url]);

  return (
    <div className="flex flex-col items-center justify-center gap-2.5 py-2">
      <div className="bg-white p-2.5 rounded-2xl border border-t-accent/25 inline-block shadow-xs">
        {qrDataUrl ? (
          <img
            src={qrDataUrl}
            alt={`QR Code Google Maps ${venueName}`}
            className="w-36 h-36 sm:w-44 sm:h-44 rounded-xl bg-white p-1.5"
          />
        ) : (
          <div className="w-36 h-36 sm:w-44 sm:h-44 rounded-xl bg-white/80 flex items-center justify-center text-xs text-slate-600">
            Memuat QR...
          </div>
        )}
      </div>
      <p className="text-[11px] uppercase tracking-[0.2em] font-semibold text-t-accent-dark">
        Scan QR Untuk Lokasi Google Maps
      </p>
    </div>
  );
};
