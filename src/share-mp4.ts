/**
 * A film of a share card, as an MP4 file. This is not part of the game: only the tool that
 * makes the cards uses it, in a browser that can encode H.264 (`VideoEncoder`).
 *
 * The file is the plainest there is: one track of video, every frame as long as the next, the
 * index of it (`moov`) before the frames (`mdat`) so that it can start to play before it has
 * all come, and the baseline profile, which has no frames that are shown out of the order they
 * are kept in. That is what a phone's messages will play in a link's card.
 */

const text = (value: string): number[] => [...value].map((letter) => letter.charCodeAt(0));
const u16 = (value: number): number[] => [(value >> 8) & 255, value & 255];
const u32 = (value: number): number[] => [(value >>> 24) & 255, (value >>> 16) & 255, (value >>> 8) & 255, value & 255];
const zeros = (count: number): number[] => new Array<number>(count).fill(0);

type Bytes = number[] | Uint8Array;

/** A box: its length, its four letters, and what is in it. */
function box(name: string, ...parts: Bytes[]): Uint8Array {
  const size = 8 + parts.reduce((sum, part) => sum + part.length, 0);
  const out = new Uint8Array(size);
  out.set(u32(size), 0);
  out.set(text(name), 4);
  let at = 8;
  for (const part of parts) {
    out.set(part, at);
    at += part.length;
  }
  return out;
}

/** A box that starts with a version and flags. */
const full = (name: string, version: number, flags: number, ...parts: Bytes[]): Uint8Array => box(name, [version, ...u32(flags).slice(1)], ...parts);

const MATRIX = [...u32(0x10000), ...zeros(12), ...u32(0x10000), ...zeros(12), ...u32(0x40000000)];

interface Sample {
  data: Uint8Array;
  key: boolean;
}

/** Put encoded frames in a file. `record` is the encoder's own account of the stream (its `avcC`). */
export function mp4(samples: Sample[], record: Uint8Array, width: number, height: number, frameMs: number): Uint8Array {
  const scale = 1000;
  const length = samples.length * frameMs;
  const stbl = (offset: number): Uint8Array =>
    box(
      "stbl",
      full(
        "stsd",
        0,
        0,
        u32(1),
        box("avc1", zeros(6), u16(1), zeros(16), u16(width), u16(height), u32(0x480000), u32(0x480000), zeros(4), u16(1), zeros(32), u16(24), u16(0xffff), box("avcC", record)),
      ),
      full("stts", 0, 0, u32(1), u32(samples.length), u32(frameMs)),
      full("stss", 0, 0, u32(samples.filter((sample) => sample.key).length), samples.flatMap((sample, index) => (sample.key ? u32(index + 1) : []))),
      full("stsc", 0, 0, u32(1), u32(1), u32(samples.length), u32(1)),
      full("stsz", 0, 0, u32(0), u32(samples.length), samples.flatMap((sample) => u32(sample.data.length))),
      full("stco", 0, 0, u32(1), u32(offset)),
    );
  const moov = (offset: number): Uint8Array =>
    box(
      "moov",
      full("mvhd", 0, 0, u32(0), u32(0), u32(scale), u32(length), u32(0x10000), u16(0x100), zeros(10), MATRIX, zeros(24), u32(2)),
      box(
        "trak",
        full("tkhd", 0, 3, u32(0), u32(0), u32(1), zeros(4), u32(length), zeros(8), u16(0), u16(0), u16(0), zeros(2), MATRIX, u32(width << 16), u32(height << 16)),
        box(
          "mdia",
          full("mdhd", 0, 0, u32(0), u32(0), u32(scale), u32(length), u16(0x55c4), u16(0)),
          full("hdlr", 0, 0, u32(0), text("vide"), zeros(12), text("VideoHandler"), [0]),
          box("minf", full("vmhd", 0, 1, zeros(8)), box("dinf", full("dref", 0, 0, u32(1), full("url ", 0, 1))), stbl(offset)),
        ),
      ),
    );
  const ftyp = box("ftyp", text("isom"), u32(0x200), text("isom"), text("iso2"), text("avc1"), text("mp41"));
  // The index says where the frames start, and they start after the index: so it is made twice.
  const start = ftyp.length + moov(0).length + 8;
  const index = moov(start);
  const size = samples.reduce((sum, sample) => sum + sample.data.length, 0);
  const out = new Uint8Array(start + size);
  out.set(ftyp, 0);
  out.set(index, ftyp.length);
  out.set(u32(8 + size), start - 8);
  out.set(text("mdat"), start - 4);
  let at = start;
  for (const sample of samples) {
    out.set(sample.data, at);
    at += sample.data.length;
  }
  return out;
}

/** Encode pictures, all of one size and each shown as long as the next, and put them in a file. */
export async function film(frames: HTMLCanvasElement[], frameMs: number, bitrate: number): Promise<Uint8Array> {
  const { width, height } = frames[0]!;
  const samples: Sample[] = [];
  let record: Uint8Array | null = null;
  let failed: Error | null = null;
  const encoder = new VideoEncoder({
    output: (chunk, about) => {
      const data = new Uint8Array(chunk.byteLength);
      chunk.copyTo(data);
      samples.push({ data, key: chunk.type === "key" });
      const described = about?.decoderConfig?.description;
      if (described && !record) record = ArrayBuffer.isView(described) ? new Uint8Array(described.buffer, described.byteOffset, described.byteLength).slice() : new Uint8Array(described).slice();
    },
    error: (error) => {
      failed = error;
    },
  });
  // Baseline, level 3.1. `avc` format is each frame as lengths and pieces, as the file keeps them.
  encoder.configure({ codec: "avc1.42E01F", width, height, bitrate, framerate: 1000 / frameMs, latencyMode: "quality", avc: { format: "avc" } });
  frames.forEach((canvas, index) => {
    const frame = new VideoFrame(canvas, { timestamp: index * frameMs * 1000, duration: frameMs * 1000 });
    encoder.encode(frame, { keyFrame: index === 0 });
    frame.close();
  });
  await encoder.flush();
  encoder.close();
  if (failed) throw failed;
  if (!record) throw new Error("the encoder did not say what its stream is");
  if (samples.length !== frames.length) throw new Error(`${frames.length} pictures went in and ${samples.length} frames came out`);
  return mp4(samples, record, width, height, frameMs);
}
