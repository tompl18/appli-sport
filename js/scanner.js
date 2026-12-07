// Lecture de codes-barres avec la caméra, via la bibliothèque ZXing copiée dans /vendor.
// Elle n'est chargée qu'au premier scan, pour garder l'appli rapide au démarrage.

let loading = null;

function loadZXing() {
  if (window.ZXing) return Promise.resolve(window.ZXing);
  if (!loading) {
    loading = new Promise((resolve, reject) => {
      const s = document.createElement('script');
      s.src = 'vendor/zxing.min.js';
      s.onload = () => resolve(window.ZXing);
      s.onerror = () => { loading = null; reject(new Error('Lecteur de codes-barres indisponible.')); };
      document.head.appendChild(s);
    });
  }
  return loading;
}

/**
 * Démarre la caméra arrière dans <video> et appelle onCode(code) au premier code lu.
 * Renvoie une fonction pour tout arrêter.
 */
export async function startScan(video, onCode) {
  const ZX = await loadZXing();
  const hints = new Map();
  hints.set(ZX.DecodeHintType.POSSIBLE_FORMATS, [
    ZX.BarcodeFormat.EAN_13, ZX.BarcodeFormat.EAN_8, ZX.BarcodeFormat.UPC_A, ZX.BarcodeFormat.UPC_E,
  ]);
  const reader = new ZX.BrowserMultiFormatReader(hints, 300);
  let done = false;
  const stop = () => {
    done = true;
    try { reader.reset(); } catch { /* déjà arrêté */ }
    const stream = video.srcObject;
    if (stream) stream.getTracks().forEach((t) => t.stop());
    video.srcObject = null;
  };
  try {
    await reader.decodeFromConstraints(
      { audio: false, video: { facingMode: { ideal: 'environment' }, width: { ideal: 1280 }, height: { ideal: 720 } } },
      video,
      (result) => {
        if (result && !done) {
          done = true;
          stop();
          onCode(result.getText());
        }
      },
    );
  } catch (e) {
    stop();
    if (e?.name === 'NotAllowedError') throw new Error('Accès à la caméra refusé. Autorise-le dans Réglages › Safari › Caméra, ou tape le code à la main.');
    if (e?.name === 'NotFoundError') throw new Error('Aucune caméra trouvée. Tape le code à la main.');
    throw new Error('Impossible d’ouvrir la caméra. Tape le code à la main.');
  }
  return stop;
}
