/**
 * Hardware Adapters (UI Phase + Backend-ready interfaces).
 * Each device (RFID reader, Barcode scanner, Webcam) sits behind its own adapter
 * so USB HID Raw Input, Serial COM, or SDK drivers can be swapped without UI changes.
 */

export class KeyboardWedgeRfidAdapter {
  constructor() {
    this.mode = 'usb_hid';
    this.deviceId = null;
    this.prefix = 'RFID:';
    this.listeners = new Set();
  }

  configure({ deviceId = null, prefix = 'RFID:' } = {}) {
    this.deviceId = deviceId;
    this.prefix = prefix;
  }

  subscribe(fn) {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  emitScan(uid, source = 'hardware') {
    const cleanUid = String(uid || '').trim().toUpperCase();
    if (!cleanUid) return;
    const event = {
      type: 'rfid',
      uid: cleanUid,
      source,
      deviceId: this.deviceId || 'SIM-RFID-01',
      timestamp: new Date().toISOString()
    };
    this.listeners.forEach((fn) => fn(event));
  }
}

export class KeyboardWedgeBarcodeAdapter {
  constructor() {
    this.mode = 'usb_hid';
    this.deviceId = null;
    this.prefix = 'BAR:';
    this.listeners = new Set();
  }

  configure({ deviceId = null, prefix = 'BAR:' } = {}) {
    this.deviceId = deviceId;
    this.prefix = prefix;
  }

  subscribe(fn) {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  emitScan(code, source = 'hardware') {
    const cleanCode = String(code || '').trim();
    if (!cleanCode) return;
    const event = {
      type: 'barcode',
      code: cleanCode,
      source,
      deviceId: this.deviceId || 'SIM-BARCODE-01',
      timestamp: new Date().toISOString()
    };
    this.listeners.forEach((fn) => fn(event));
  }
}

export class UsbCameraAdapter {
  async listDevices() {
    if (!navigator?.mediaDevices?.enumerateDevices) return [];
    try {
      const devices = await navigator.mediaDevices.enumerateDevices();
      return devices.filter((d) => d.kind === 'videoinput');
    } catch {
      return [];
    }
  }

  async startStream(deviceId) {
    if (!navigator?.mediaDevices?.getUserMedia) {
      throw new Error('Caméra indisponible dans cet environnement.');
    }
    return navigator.mediaDevices.getUserMedia({
      video: deviceId ? { deviceId: { exact: deviceId } } : true,
      audio: false
    });
  }

  captureFromVideo(videoEl) {
    if (!videoEl || !videoEl.videoWidth) return null;
    const canvas = document.createElement('canvas');
    canvas.width = videoEl.videoWidth;
    canvas.height = videoEl.videoHeight;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(videoEl, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL('image/jpeg', 0.85);
  }
}

export const rfidAdapter = new KeyboardWedgeRfidAdapter();
export const barcodeAdapter = new KeyboardWedgeBarcodeAdapter();
export const cameraAdapter = new UsbCameraAdapter();

/**
 * Discriminates burst scanner input in pure browser mode using configured prefixes
 * (e.g. RFID:1001 or BAR:61300123) or explicit simulator events, so manual typing
 * in normal inputs is never misread as a scan.
 * In Phase B (Electron backend), Windows Raw Input (hDevice) provides hardware-level isolation.
 */
export function attachBrowserScannerListener({ onRfid, onBarcode, isCaptureDisabled }) {
  let buffer = '';
  let lastKeyTime = 0;

  function handleKeyDown(e) {
    if (isCaptureDisabled && isCaptureDisabled()) return;

    const tag = e.target?.tagName?.toLowerCase();
    const isTypingInInput = tag === 'input' || tag === 'textarea' || tag === 'select';
    const now = Date.now();

    if (now - lastKeyTime > 80) {
      buffer = '';
    }
    lastKeyTime = now;

    if (e.key === 'Enter') {
      if (buffer.startsWith(rfidAdapter.prefix)) {
        e.preventDefault();
        const uid = buffer.slice(rfidAdapter.prefix.length).trim();
        buffer = '';
        if (uid) onRfid?.(uid);
        return;
      }
      if (buffer.startsWith(barcodeAdapter.prefix)) {
        e.preventDefault();
        const code = buffer.slice(barcodeAdapter.prefix.length).trim();
        buffer = '';
        if (code) onBarcode?.(code);
        return;
      }
      buffer = '';
      return;
    }

    if (e.key.length === 1 && !e.ctrlKey && !e.altKey && !e.metaKey) {
      if (!isTypingInInput || buffer.startsWith('RFID:') || buffer.startsWith('BAR:')) {
        buffer += e.key;
      } else if (buffer.length < 5) {
        buffer += e.key;
      }
    }
  }

  window.addEventListener('keydown', handleKeyDown);
  return () => window.removeEventListener('keydown', handleKeyDown);
}
