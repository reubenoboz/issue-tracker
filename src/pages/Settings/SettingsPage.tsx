import React, { useState, useEffect } from 'react';
import { toast } from 'react-toastify';

const POLLING_STORAGE_KEY = 'polling_interval';
const DEFAULT_INTERVAL = 10;

export const SettingsPage = () => {
  const [seconds, setSeconds] = useState<string>('');

  useEffect(() => {
    const stored = localStorage.getItem(POLLING_STORAGE_KEY);
    const value = stored ? parseInt(stored, 10) / 1000 : DEFAULT_INTERVAL;
    setSeconds(value.toString());
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const numSeconds = parseFloat(seconds);
    if (!isNaN(numSeconds) && numSeconds > 0) {
      const milliseconds = numSeconds * 1000;
      localStorage.setItem(POLLING_STORAGE_KEY, milliseconds.toString());
      toast.success(
        'Polling interval saved! Refresh the page to apply changes.'
      );
    }
  };

  const handleReset = () => {
    const defaultMs = DEFAULT_INTERVAL * 1000;
    localStorage.setItem(POLLING_STORAGE_KEY, defaultMs.toString());
    setSeconds(DEFAULT_INTERVAL.toString());
    toast.info('Reset to default! Refresh the page to apply changes.');
  };

  return (
    <div style={{ padding: '2rem', maxWidth: '600px' }}>
      <h1 style={{ marginBottom: '1rem' }}>Settings</h1>

      <form onSubmit={handleSubmit}>
        <div style={{ marginBottom: '1rem' }}>
          <label
            htmlFor="polling-seconds"
            style={{
              display: 'block',
              marginBottom: '0.5rem',
              fontWeight: '500',
            }}
          >
            Polling Interval (seconds)
          </label>
          <input
            id="polling-seconds"
            type="number"
            value={seconds}
            onChange={(e) => setSeconds(e.target.value)}
            min="1"
            step="0.1"
            style={{
              width: '100%',
              padding: '0.5rem',
              fontSize: '1rem',
              border: '1px solid #ccc',
              borderRadius: '4px',
            }}
            required
          />
          <div
            style={{
              fontSize: '0.875rem',
              color: '#666',
              marginTop: '0.25rem',
            }}
          >
            Minimum: 1 second
          </div>
        </div>

        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <button
            type="submit"
            style={{
              padding: '0.5rem 1rem',
              background: '#2563eb',
              color: 'white',
              border: 'none',
              borderRadius: '4px',
              cursor: 'pointer',
              fontWeight: '500',
            }}
          >
            Save
          </button>
          <button
            type="button"
            onClick={handleReset}
            style={{
              padding: '0.5rem 1rem',
              background: '#6b7280',
              color: 'white',
              border: 'none',
              borderRadius: '4px',
              cursor: 'pointer',
              fontWeight: '500',
            }}
          >
            Reset to Default
          </button>
        </div>
      </form>
    </div>
  );
};
