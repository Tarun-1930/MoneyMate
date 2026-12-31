import React, { useState, useEffect } from 'react';
import { Lock, Fingerprint, Delete, ShieldCheck } from 'lucide-react';
import { verifyPin, unlockWithBiometric, isBiometricSupported } from '../utils/security';

interface LockScreenProps {
  pinSalt?: string;
  pinHash?: string;
  biometricEnabled: boolean;
  biometricCredentialId?: string;
  onUnlock: () => void;
}

export const LockScreen: React.FC<LockScreenProps> = ({
  pinSalt,
  pinHash,
  biometricEnabled,
  biometricCredentialId,
  onUnlock,
}) => {
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');
  const [bioAvailable, setBioAvailable] = useState(false);

  useEffect(() => {
    isBiometricSupported().then((ok) => setBioAvailable(ok && biometricEnabled && Boolean(biometricCredentialId)));
  }, [biometricEnabled, biometricCredentialId]);

  const handleDigit = async (digit: string) => {
    if (pin.length >= 4) return;
    setError('');
    const next = pin + digit;
    setPin(next);

    if (next.length === 4) {
      const ok = await verifyPin(next, pinSalt, pinHash);
      if (ok) {
        onUnlock();
      } else {
        setError('Incorrect PIN. Please try again.');
        setTimeout(() => setPin(''), 350);
      }
    }
  };

  const handleBackspace = () => {
    setError('');
    setPin((prev) => prev.slice(0, -1));
  };

  const handleBiometric = async () => {
    setError('');
    const ok = await unlockWithBiometric(biometricCredentialId);
    if (ok) {
      onUnlock();
    } else {
      setError('Fingerprint check cancelled or failed. Enter your PIN instead.');
    }
  };

  return (
    <div className="fixed inset-0 z-[60] bg-[#0A2558] text-white flex flex-col items-center justify-center p-6 animate-mm-fade">
      <div className="w-full max-w-xs flex flex-col items-center">
        <div className="w-16 h-16 rounded-3xl bg-white/10 border border-white/20 flex items-center justify-center mb-5">
          <Lock className="w-7 h-7 text-blue-100" />
        </div>
        <h1 className="text-2xl font-bold tracking-tight">MoneyMate</h1>
        <p className="mt-1.5 text-sm text-blue-200 text-center">
          Enter your 4-digit app PIN to unlock
        </p>

        {/* PIN dots */}
        <div className="mt-7 flex items-center gap-4" aria-label={`Entered ${pin.length} of 4 digits`}>
          {[0, 1, 2, 3].map((i) => (
            <div
              key={i}
              className={`w-4 h-4 rounded-full border-2 transition-all duration-150 ${
                i < pin.length
                  ? 'bg-white border-white scale-110'
                  : 'border-blue-300/60 bg-transparent'
              }`}
            />
          ))}
        </div>

        <div className="mt-4 h-6 text-center">
          {error && <p className="text-xs font-medium text-amber-300">{error}</p>}
        </div>

        {/* Keypad */}
        <div className="mt-4 w-full grid grid-cols-3 gap-3.5">
          {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((d) => (
            <button
              key={d}
              type="button"
              onClick={() => handleDigit(d)}
              className="h-16 rounded-2xl bg-white/10 hover:bg-white/20 active:scale-95 text-2xl font-semibold tabular-nums transition-all flex items-center justify-center"
            >
              {d}
            </button>
          ))}
          {bioAvailable ? (
            <button
              type="button"
              onClick={handleBiometric}
              aria-label="Unlock with fingerprint"
              className="h-16 rounded-2xl bg-[#1D63DC] hover:bg-[#2570F0] active:scale-95 transition-all flex items-center justify-center"
            >
              <Fingerprint className="w-6 h-6" />
            </button>
          ) : (
            <div className="h-16 flex items-center justify-center text-blue-300/50">
              <ShieldCheck className="w-5 h-5" />
            </div>
          )}
          <button
            type="button"
            onClick={() => handleDigit('0')}
            className="h-16 rounded-2xl bg-white/10 hover:bg-white/20 active:scale-95 text-2xl font-semibold tabular-nums transition-all flex items-center justify-center"
          >
            0
          </button>
          <button
            type="button"
            onClick={handleBackspace}
            aria-label="Delete digit"
            className="h-16 rounded-2xl bg-white/5 hover:bg-white/15 active:scale-95 transition-all flex items-center justify-center text-blue-100"
          >
            <Delete className="w-6 h-6" />
          </button>
        </div>

        <p className="mt-7 text-xs text-blue-200/75 text-center leading-relaxed">
          Separate on-device app lock. MoneyMate never asks for your bank PIN or OTP.
        </p>
      </div>
    </div>
  );
};
