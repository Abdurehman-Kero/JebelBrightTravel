import { defineConfig } from "@neon/config/v1";

export default defineConfig({
  // Declare your Neon services here
  preview: {
    realtime: true,
  },
  auth: false,
  buckets: {
    // "private" is the default; use "public_read" for anonymous reads.
    // The API serves every picture itself at /media/<key>, so both stay private:
    // photos = S3_BUCKET (pictures), documents = S3_PRIVATE_BUCKET (traveler documents).
    photos: { access: "private" },
    documents: { access: "private" },
  },
  // Branch policy: per-branch tuning
  branch: (branch) => {
    if (branch.isDefault) {
      // Default branch: no overrides, uses project defaults
      return {};
    }
    if (!branch.exists) {
      // New non-default branches: auto-expire
      // Run `neon checkout <name>` to create a new branch with these settings
      return { ttl: "7d" };
    }
    // Existing branch: no changes
    return {};
  },
});
