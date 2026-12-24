// Records the voice with the phone's microphone.
const problem = (message) => Object.assign(new Error(message), { kind: 'mic' });

// onlevel gets the loudness (0 to 1) many times a second, for the moving bars.
export async function record(onlevel) {
  if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder) throw problem('This browser cannot record your voice.');
  let stream;
  try {
    stream = await navigator.mediaDevices.getUserMedia({ audio: true });
  } catch (error) {
    throw problem(error.name === 'NotAllowedError' ? 'Wordoo may not use the microphone. Allow it in your phone’s settings for this app, then try again.' : 'I could not find a microphone.');
  }
  const recorder = new MediaRecorder(stream, { audioBitsPerSecond: 32000 });
  const pieces = [];
  recorder.ondataavailable = (event) => pieces.push(event.data);

  const context = new AudioContext();
  const analyser = context.createAnalyser();
  context.createMediaStreamSource(stream).connect(analyser);
  const samples = new Uint8Array(analyser.fftSize);
  const meter = setInterval(() => {
    analyser.getByteTimeDomainData(samples);
    onlevel(Math.min(1, Math.max(...samples.map((n) => Math.abs(n - 128))) / 80));
  }, 90);

  const ended = new Promise((resolve) => { recorder.onstop = resolve; });
  recorder.start();
  // Gives the recording as { mimeType, data }, with data in base64.
  return async function stop() {
    clearInterval(meter);
    if (recorder.state !== 'inactive') recorder.stop();
    stream.getTracks().forEach((track) => track.stop());
    context.close();
    await ended;
    const type = recorder.mimeType.split(';')[0];
    const bytes = new Uint8Array(await new Blob(pieces).arrayBuffer());
    let binary = '';
    for (let i = 0; i < bytes.length; i += 8192) binary += String.fromCharCode(...bytes.subarray(i, i + 8192));
    return { mimeType: type === 'audio/mp4' ? 'audio/m4a' : type, data: btoa(binary) };
  };
}
