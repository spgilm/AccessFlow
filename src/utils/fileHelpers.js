/** Local image file reader with MIME and size precheck, not a malware scanner or content-authenticity check. */
const MAX_IMAGE_BYTES = 900_000;

/** Return error message or empty string for image MIME and 900 KB bound. */
export function validateImageFile(file) {
  if (!file) {
    return "Choose an image file first.";
  }

  if (!file.type.startsWith("image/")) {
    return "The selected file must be an image.";
  }

  if (file.size > MAX_IMAGE_BYTES) {
    return "Use a smaller image. For this prototype, images should be under 900 KB.";
  }

  return "";
}

/** Read validated file asynchronously; reject on invalid input or FileReader error. */
export function readFileAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    const validationError = validateImageFile(file);

    if (validationError) {
      reject(new Error(validationError));
      return;
    }

    const reader = new FileReader();

    reader.onload = () => {
      resolve(String(reader.result));
    };

    reader.onerror = () => {
      reject(new Error("Could not read the selected image."));
    };

    reader.readAsDataURL(file);
  });
}
