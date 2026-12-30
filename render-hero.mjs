import { execFileSync as run, spawn } from "node:child_process";
import { once } from "node:events";
let size = 896;
const read = (filter) =>
  run(
    "ffmpeg",
    [
      "-loglevel",
      "error",
      "-i",
      "public/hero.webp",
      "-vf",
      "scale=896:896," + filter,
      "-f",
      "rawvideo",
      "-pix_fmt",
      "rgb24",
      "-",
    ],
    { maxBuffer: 5e6 },
  );
let a = read("null"),
  edge = read("edgedetect=low=0.035:high=0.12");
let enc = spawn(
  "ffmpeg",
  [
    "-y",
    "-loglevel",
    "error",
    "-f",
    "rawvideo",
    "-s",
    "896x896",
    "-r",
    "24",
    "-pix_fmt",
    "rgb24",
    "-i",
    "-",
    "-c:v",
    "libx264",
    "-crf",
    "20",
    "-movflags",
    "faststart",
    "-pix_fmt",
    "yuv420p",
    "public/sweep.mp4",
  ],
  { stdio: ["pipe", "ignore", "inherit"] },
);
for (let j = 0; j < 144; j++) {
  let frame = Buffer.from(a),
    line = Math.floor(-240 + j * 10);
  for (let x = Math.max(0, line - 192); x < Math.min(line + 6, size); x++) {
    let d = line - x,
      alpha = Math.max(0, 1 - d / 192) ** 2;
    for (let y = 0; y < size; y++) {
      let k = (x + y * size) * 3;
      let z = edge[k] / 255;
      for (let c = 0; c < 3; c++) {
        let val =
          a[k + c] * (1 - alpha * 0.66) +
          alpha *
            ([52, 190, 255][c] * z +
              (d < 2
                ? Math.max(0, 1 - Math.abs(d) / 6) * [25, 95, 135][c]
                : 0));
        frame[k + c] = Math.min(val, 255);
      }
    }
  }
  if (!enc.stdin.write(frame)) await once(enc.stdin, "drain");
}
enc.stdin.end();
