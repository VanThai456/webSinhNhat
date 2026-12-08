export type CompressedImageResult = {
  dataUrl: string;
  sizeKb: number;
};

const MAX_DIMENSION = 1080;
const MAX_RAW_BYTES = 15 * 1024 * 1024;

export async function compressImageFile(
  file: File,
): Promise<CompressedImageResult> {
  if (!file.type.startsWith("image/")) {
    throw new Error("Vui lòng chọn tệp hình ảnh (JPG, PNG, WebP...).");
  }

  if (file.size > MAX_RAW_BYTES) {
    throw new Error("Ảnh quá lớn (tối đa 15 MB). Vui lòng chọn ảnh nhỏ hơn.");
  }

  const objectUrl = URL.createObjectURL(file);

  try {
    const image = await loadImage(objectUrl);
    const scale = Math.min(
      1,
      MAX_DIMENSION / Math.max(image.naturalWidth, image.naturalHeight, 1),
    );
    const width = Math.max(1, Math.round(image.naturalWidth * scale));
    const height = Math.max(1, Math.round(image.naturalHeight * scale));

    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;

    const context = canvas.getContext("2d");
    if (!context) {
      throw new Error("Trình duyệt không hỗ trợ xử lý ảnh.");
    }

    context.drawImage(image, 0, 0, width, height);

    let dataUrl = canvas.toDataURL("image/webp", 0.82);
    if (!dataUrl.startsWith("data:image/webp")) {
      dataUrl = canvas.toDataURL("image/jpeg", 0.82);
    }

    const base64Length = dataUrl.split(",")[1]?.length ?? 0;
    const sizeKb = Math.max(1, Math.round((base64Length * 3) / 4 / 1024));

    return { dataUrl, sizeKb };
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () =>
      reject(new Error("Không thể đọc ảnh này. Vui lòng thử tệp khác."));
    img.src = src;
  });
}

