import { createAdminSupabase } from "./admin";

/**
 * Bucket for product photos. Create it once in Supabase → Storage → New
 * bucket → name it exactly this, mark it Public (so product images load
 * without a signed URL). next.config.js already allows
 * *.supabase.co/storage/v1/object/public/**, so no further config is needed.
 *
 * Swapping to Cloudinary later: replace the body of uploadProductImage()
 * with a call to Cloudinary's upload API and return the secure_url it
 * gives back — everything that calls this function (the admin uploader,
 * the /api/admin/upload route) stays the same.
 */
export const PRODUCT_IMAGES_BUCKET = "product-images";

function slugifyFilename(name: string) {
  const dot = name.lastIndexOf(".");
  const base = dot > 0 ? name.slice(0, dot) : name;
  const ext = dot > 0 ? name.slice(dot) : "";
  const safeBase = base
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
  return `${safeBase || "image"}-${Date.now()}${ext.toLowerCase()}`;
}

/**
 * Uploads a single image file to the product-images Supabase Storage
 * bucket and returns its public URL, ready to paste into a product's
 * `images` array. Server-only — uses the service-role client, so only
 * call this from an API route (see app/api/admin/upload/route.ts).
 */
export async function uploadProductImage(file: File): Promise<string> {
  const supabase = createAdminSupabase();
  const path = slugifyFilename(file.name);

  const { error } = await supabase.storage
    .from(PRODUCT_IMAGES_BUCKET)
    .upload(path, file, { contentType: file.type, upsert: false });

  if (error) throw new Error(error.message);

  const { data } = supabase.storage.from(PRODUCT_IMAGES_BUCKET).getPublicUrl(path);
  return data.publicUrl;
}

/** Deletes a previously uploaded image, given the public URL stored on a product. */
export async function deleteProductImage(publicUrl: string): Promise<void> {
  const marker = `/storage/v1/object/public/${PRODUCT_IMAGES_BUCKET}/`;
  const idx = publicUrl.indexOf(marker);
  if (idx === -1) return; // not one of ours (e.g. a /images/seed/ or external URL) — nothing to clean up

  const path = publicUrl.slice(idx + marker.length);
  const supabase = createAdminSupabase();
  await supabase.storage.from(PRODUCT_IMAGES_BUCKET).remove([path]);
}
