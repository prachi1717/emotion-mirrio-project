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
  const emotion = detections[0].expressions.asSortedArray()[0].expression;
  emotionText.innerText = `Emotion: ${emotion}`;

  // 👇 New part: background color change
  if (emotion === "happy") {
    document.body.style.backgroundColor = "#ffe066"; // yellow
  } else if (emotion === "sad") {
    document.body.style.backgroundColor = "#a0c4ff"; // blue
  } else if (emotion === "angry") {
    document.body.style.backgroundColor = "#ffadad"; // red
  } else if (emotion === "surprised") {
    document.body.style.backgroundColor = "#ffd6a5"; // orange
  } else if (emotion === "neutral") {
    document.body.style.backgroundColor = "#d3d3d3"; // gray
  } else {
    document.body.style.backgroundColor = "white";
  }

} else {
  emotionText.innerText = "No face detected...";
  document.body.style.backgroundColor = "white";
}

  }, 1000);
});
