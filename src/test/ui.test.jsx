import React from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import App from '../App.jsx';
import ScanOverlayCard from '../components/ScanOverlayCard.jsx';
import { createGymStore } from '../services/mockBackend.js';

afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

describe('Orven Gym UI Integration', () => {
  it('logs in as men_manager, hides admin tabs, and shows only male members', () => {
    const store = createGymStore();
    store.setSimulatedTime('10:00');
    render(<App api={store} />);

    fireEvent.click(screen.getByRole('button', { name: 'Resp. Hommes' }));
    fireEvent.click(screen.getByRole('button', { name: /Se connecter/i }));

    expect(screen.getByText(/Section Hommes uniquement/i)).toBeInTheDocument();
    expect(screen.getByText(/Amine Benali/i)).toBeInTheDocument();
    expect(screen.queryByText(/Meriem Boudiaf/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/Tableau Financier/i)).not.toBeInTheDocument();
  });

  it('auto-logs out men_manager when simulated time hits 14:10 and returns to login screen', () => {
    vi.useFakeTimers();
    const store = createGymStore();
    store.setSimulatedTime('13:55');
    render(<App api={store} />);

    fireEvent.click(screen.getByRole('button', { name: 'Resp. Hommes' }));
    fireEvent.click(screen.getByRole('button', { name: /Se connecter/i }));
    expect(screen.getByText(/Section Hommes uniquement/i)).toBeInTheDocument();

    // Advance time to 14:10 and trigger polling interval
    store.setSimulatedTime('14:10');
    act(() => {
      vi.advanceTimersByTime(16000);
    });

    expect(screen.getByText(/Connexion Personnel/i)).toBeInTheDocument();
    expect(screen.getByText(/déconnexion automatique effectuée/i)).toBeInTheDocument();
  });

  it('displays 10-second ScanOverlayCard that auto-closes after 10s and supports manual close', () => {
    vi.useFakeTimers();
    const onClose = vi.fn();
    const scanEvent = {
      result: 'granted',
      memberName: 'Amine Benali',
      memberNumber: '0001',
      rfidTag: 'RFID-1001',
      planName: 'Mensuel Accès Complet',
      daysLeft: 20,
      clockWarning: false
    };

    const { rerender } = render(<ScanOverlayCard scanEvent={scanEvent} onClose={onClose} />);
    expect(screen.getByText(/ACCÈS AUTORISÉ/i)).toBeInTheDocument();
    expect(screen.getByText(/20 jours restants/i)).toBeInTheDocument();

    // Manual close works immediately
    fireEvent.click(screen.getByRole('button', { name: /Fermer/i }));
    expect(onClose).toHaveBeenCalledTimes(1);

    // Auto-close after 10 seconds
    const onAutoClose = vi.fn();
    rerender(<ScanOverlayCard scanEvent={{ ...scanEvent, rfidTag: 'RFID-1002' }} onClose={onAutoClose} />);
    act(() => {
      vi.advanceTimersByTime(10000);
    });
    expect(onAutoClose).toHaveBeenCalledTimes(1);
  });

  it('triggers scan overlay from Access Screen simulator and shows admin Financial Dashboard', () => {
    const store = createGymStore();
    store.setSimulatedTime('10:00');
    render(<App api={store} />);

    fireEvent.click(screen.getByRole('button', { name: 'Admin' }));
    fireEvent.click(screen.getByRole('button', { name: /Se connecter/i }));

    expect(screen.getByText(/Revenus Totaux/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Exporter CSV/i })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Écran d'Accès/i }));
    fireEvent.click(screen.getByRole('button', { name: /Scan #0001 Amine/i }));

    expect(screen.getByRole('dialog', { name: /Résultat scan RFID/i })).toBeInTheDocument();
  });
});
