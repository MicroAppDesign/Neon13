"use client";

import { useState } from 'react';
import ManifestoScreen from './_components/ManifestoScreen';
import Terminal from './_components/Terminal';

export default function Page() {
  const [acknowledged, setAcknowledged] = useState(false);

  return (
    <main
      style={{
        position: 'relative',
        zIndex: 10,
        height: '100dvh',
        width: '100%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '16px',
      }}
    >
      {!acknowledged ? (
        <ManifestoScreen onAcknowledge={() => setAcknowledged(true)} />
      ) : (
        <Terminal />
      )}
    </main>
  );
}
