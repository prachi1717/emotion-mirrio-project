const video = document.getElementById("camera");
const emotionText = document.getElementById("emotionText");

// Load models from CDN (you can change to 'models' if using local)
Promise.all([
  faceapi.nets.tinyFaceDetector.loadFromUri('https://justadudewhohacks.github.io/face-api.js/models'),
  faceapi.nets.faceExpressionNet.loadFromUri('https://justadudewhohacks.github.io/face-api.js/models')
]).then(startVideo);

function startVideo() {
  navigator.mediaDevices.getUserMedia({ video: true })
    .then(stream => {
      video.srcObject = stream;
    })
    .catch(err => console.error("Camera error:", err));
}

video.addEventListener('playing', () => {
  const canvas = faceapi.createCanvasFromMedia(video);
  document.body.append(canvas);
  const displaySize = { width: video.width, height: video.height };
  faceapi.matchDimensions(canvas, displaySize);

  setInterval(async () => {
    const detections = await faceapi
      .detectAllFaces(video, new faceapi.TinyFaceDetectorOptions())
      .withFaceExpressions();

    const resizedDetections = faceapi.resizeResults(detections, displaySize);
    canvas.getContext('2d').clearRect(0, 0, canvas.width, canvas.height);
    faceapi.draw.drawDetections(canvas, resizedDetections);
    faceapi.draw.drawFaceExpressions(canvas, resizedDetections);

    if (detections[0]) {
      const expressions = detections[0].expressions;
      const highestExpression = Object.keys(expressions).reduce((a, b) =>
        expressions[a] > expressions[b] ? a : b
      );

      emotionText.innerText = `Emotion: ${highestExpression}`;

      // 🎨 Background color based on emotion
      switch (highestExpression) {
        case "happy":
          document.body.style.backgroundColor = "#fc90c6ff"; // light green
          break;
        case "sad":
          document.body.style.backgroundColor = "#786219ff"; // light blue
          break;
        case "angry":
          document.body.style.backgroundColor = "#c7091cff"; // light red/pink
          break;
        case "surprised":
          document.body.style.backgroundColor = "#fff9c4"; // light yellow
          break;
        default:
          document.body.style.backgroundColor = "#4458bbffff"; // neutral gray
      }

    } else {
      emotionText.innerText = "No face detected...";
      document.body.style.backgroundColor = "#e0e0e0"; // default color
    }
  }, 1000);
});
