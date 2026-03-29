import * as faceapi from 'face-api.js';

// Load models from the official face-api.js CDN — no local files needed.
const MODEL_URL =
  'https://raw.githubusercontent.com/justadudewhohacks/face-api.js/master/weights';

let loadPromise: Promise<void> | null = null;

export function loadModels(): Promise<void> {
  if (!loadPromise) {
    loadPromise = Promise.all([
      faceapi.nets.tinyFaceDetector.loadFromUri(MODEL_URL),
      faceapi.nets.faceExpressionNet.loadFromUri(MODEL_URL),
    ]).then(() => undefined);
  }
  return loadPromise;
}
