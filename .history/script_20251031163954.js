const video = document.getElementById("video");
const emotionText = document.getElementById("emotionText");

Promise.all([
  faceapi.nets.tinyFaceDetector.loadFromUri("https://cdn.jsdelivr.net/npm/face-api.js/weights/"),
  faceapi.nets.faceExpressionNet.loadFromUri("https://cdn.jsdelivr.net/npm/face-api.js/weights/")
]).then(startVideo);

function startVideo() {
  navigator.mediaDevices.getUserMedia({ video: true })
    .then(stream => { video.srcObject = stream; })
    .catch(err => console.error("Camera access denied", err));
}

video.addEventListener("playing", () => {
  const displaySize = { width: video.width, height: video.height };

  setInterval(async () => {
    const detections = await faceapi
      .detectSingleFace(video, new faceapi.TinyFaceDetectorOptions())
      .withFaceExpressions();

    if (detections) {
      const expressions = detections.expressions;
      const maxEmotion = Object.keys(expressions).reduce((a, b) => expressions[a] > expressions[b] ? a : b);

      emotionText.innerText = `You look ${maxEmotion}!`;

      // Change background based on emotion
      if (maxEmotion === "happy") document.body.style.backgroundColor = "#fff176";
      else if (maxEmotion === "sad") document.body.style.backgroundColor = "#90caf9";
      else if (maxEmotion === "angry") document.body.style.backgroundColor = "#ef9a9a";
      else document.body.style.backgroundColor = "#f0f0f0";
    }
  }, 1000);
});
