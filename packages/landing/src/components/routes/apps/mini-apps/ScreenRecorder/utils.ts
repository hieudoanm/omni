export const fmtTime = (ms: number): string => {
  const s = Math.floor(ms / 1000);
  const m = Math.floor(s / 60);
  const sec = s % 60;
  return (m < 10 ? '0' : '') + m + ':' + (sec < 10 ? '0' : '') + sec;
};

export const pickMimeType = (): string =>
  typeof MediaRecorder !== 'undefined' &&
  MediaRecorder.isTypeSupported('video/webm;codecs=vp9,opus')
    ? 'video/webm;codecs=vp9,opus'
    : 'video/webm';

export const canCapture = (): boolean =>
  typeof navigator !== 'undefined' &&
  !!navigator.mediaDevices &&
  !!navigator.mediaDevices.getDisplayMedia;
