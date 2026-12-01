// Simple browser helper to upload product images & payment screenshots to Cloudinary

export async function uploadImageToCloudinary(file, folder = "malabar-dock") {
  const cloudName = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
  const uploadPreset = process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET;

  if (
    !cloudName ||
    !uploadPreset ||
    cloudName.includes("your_cloudinary") ||
    uploadPreset.includes("your_unsigned")
  ) {
    throw new Error(
      "Cloudinary is not configured yet. Add NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME and NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET to .env.local."
    );
  }

  if (!file) {
    throw new Error("Please select an image file.");
  }

  if (!file.type.startsWith("image/")) {
    throw new Error("Only image files (PNG, JPG, WEBP) are allowed.");
  }

  if (file.size > 5 * 1024 * 1024) {
    throw new Error("Image must be smaller than 5 MB.");
  }

  const formData = new FormData();
  formData.append("file", file);
  formData.append("upload_preset", uploadPreset);
  formData.append("folder", folder);

  const response = await fetch(
    `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`,
    {
      method: "POST",
      body: formData,
    }
  );

  const data = await response.json();

  if (!response.ok || !data.secure_url) {
    throw new Error(data?.error?.message || "Image upload to Cloudinary failed.");
  }

  return data.secure_url;
}
