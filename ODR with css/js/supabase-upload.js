// Supabase Upload Manager
// This module initializes Supabase and exposes window.FileUploadManager.uploadFile
// Requires a public Storage bucket named 'disputes'. Set it to Public for simple public URLs.

// IMPORTANT: For production, consider using signed URLs and authenticated users.

import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.47.6/+esm'

const SUPABASE_URL = 'https://zsbyfvuluswwhivgvmpn.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InpzYnlmdnVsdXN3d2hpdmd2bXBuIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTg2OTM4OTAsImV4cCI6MjA3NDI2OTg5MH0.BHY8r5hAk5AXAdRO223O-h-Ce_Rev8sGjZN51EJLSBU';

// You can override the bucket name globally before this script loads:
//   window.SUPABASE_BUCKET = 'your-bucket-name';
const BUCKET_NAME = window.SUPABASE_BUCKET || 'disputes';

const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

function sanitizeSegment(s) {
  return (s || 'unknown')
    .toString()
    .toLowerCase()
    .replace(/[^a-z0-9._-]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
}

async function uploadFile(file, caseId, userEmail) {
  if (!file) throw new Error('No file provided');

  const userSeg = sanitizeSegment(userEmail);
  const caseSeg = sanitizeSegment(caseId || 'no-case');
  const ts = Date.now();
  const rand = Math.random().toString(36).slice(2, 8);
  const safeName = sanitizeSegment(file.name) || `file-${ts}`;
  const path = `${userSeg}/${caseSeg}/${ts}-${rand}-${safeName}`;

  let data, error;
  try {
    ({ data, error } = await supabase
      .storage
      .from(BUCKET_NAME)
      .upload(path, file, {
        cacheControl: '3600',
        upsert: false,
        contentType: file.type || undefined,
      }));
  } catch (e) {
    // Network or unexpected errors
    throw new Error(`Upload failed: ${e?.message || e}`);
  }

  if (error) {
    const msg = (error?.message || '').toLowerCase();
    const status = error?.statusCode || error?.status || 0;
    if (status === 404 || msg.includes('bucket') && msg.includes('not') && msg.includes('found')) {
      throw new Error(`Supabase Storage bucket '${BUCKET_NAME}' not found. Please create it in Supabase Dashboard → Storage and try again.`);
    }
    throw error;
  }

  // Get public URL (bucket must be Public). For private buckets, generate signed URLs via server or authenticated context.
  const { data: pub } = supabase.storage.from(BUCKET_NAME).getPublicUrl(path);

  return {
    path,
    bucket: BUCKET_NAME,
    publicUrl: pub?.publicUrl || null,
    name: file.name,
    size: file.size,
    contentType: file.type || null,
    uploadedAt: new Date().toISOString(),
  };
}

// Expose a simple manager matching existing usage
window.FileUploadManager = {
  uploadFile,
  supabase,
};
