import 'dotenv/config';
import crypto from 'crypto';
import express, { Request, Response, NextFunction } from 'express';
import multer from 'multer';
import path from 'path';
import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const SUPABASE_URL = process.env.VITE_SUPABASE_URL || '';
const SUPABASE_ANON_KEY = process.env.VITE_SUPABASE_ANON_KEY || '';
const SUPABASE_SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || '';
const ADMIN_INITIAL_EMAIL = (process.env.ADMIN_INITIAL_EMAIL || '').trim().toLowerCase();

const hasValidSupabaseUrl = SUPABASE_URL.startsWith('https://');
const isPublicSupabaseConfigured = hasValidSupabaseUrl && SUPABASE_ANON_KEY.length > 10;
const isServerAdminConfigured = hasValidSupabaseUrl && SUPABASE_SERVICE_ROLE_KEY.length > 10;

const supabaseAdmin: SupabaseClient | null = isServerAdminConfigured
  ? createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
    })
  : null;

const ALLOWED_MIME_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);
const MAX_UPLOAD_BYTES = 5 * 1024 * 1024; // 5MB

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_UPLOAD_BYTES },
  fileFilter: (_req, file, cb) => {
    if (!ALLOWED_MIME_TYPES.has(file.mimetype)) {
      cb(new Error('Only JPG, PNG, and WEBP image files are permitted.'));
      return;
    }
    cb(null, true);
  },
});

function hasValidImageMagicBytes(buffer: Buffer, mimeType: string): boolean {
  if (buffer.length < 12) return false;
  if (mimeType === 'image/jpeg') {
    return buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
  }
  if (mimeType === 'image/png') {
    return (
      buffer[0] === 0x89 &&
      buffer[1] === 0x50 &&
      buffer[2] === 0x4e &&
      buffer[3] === 0x47
    );
  }
  if (mimeType === 'image/webp') {
    return (
      buffer.subarray(0, 4).toString('ascii') === 'RIFF' &&
      buffer.subarray(8, 12).toString('ascii') === 'WEBP'
    );
  }
  return false;
}

function extensionForMime(mimeType: string): string {
  if (mimeType === 'image/png') return 'png';
  if (mimeType === 'image/webp') return 'webp';
  return 'jpg';
}

function generateOrderReference(): string {
  const datePart = new Date().toISOString().slice(0, 10).replace(/-/g, '');
  const randomPart = crypto.randomBytes(3).toString('hex').toUpperCase();
  return `VFE-${datePart}-${randomPart}`;
}

interface AuthenticatedRequest extends Request {
  adminUser?: { id: string; email: string };
}

async function requireAdmin(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  if (!supabaseAdmin) {
    res.status(503).json({
      error: 'Supabase server credentials are not configured.',
    });
    return;
  }

  const authHeader = req.headers.authorization || '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
  if (!token) {
    res.status(401).json({ error: 'Authentication required.' });
    return;
  }

  const { data: userData, error: userError } = await supabaseAdmin.auth.getUser(token);
  if (userError || !userData?.user) {
    res.status(401).json({ error: 'Invalid or expired session.' });
    return;
  }

  const user = userData.user;
  const email = (user.email || '').trim().toLowerCase();

  const { data: profile, error: profileError } = await supabaseAdmin
    .from('profiles')
    .select('id, role')
    .eq('id', user.id)
    .maybeSingle();

  if (profileError) {
    res.status(500).json({ error: 'Failed to verify administrator profile.' });
    return;
  }

  let isAdmin = profile?.role === 'admin';

  // Bootstrap initial admin role if ADMIN_INITIAL_EMAIL matches verified user email
  if (!isAdmin && ADMIN_INITIAL_EMAIL && email === ADMIN_INITIAL_EMAIL) {
    const { error: upsertError } = await supabaseAdmin.from('profiles').upsert(
      {
        id: user.id,
        email,
        role: 'admin',
      },
      { onConflict: 'id' }
    );
    if (!upsertError) {
      isAdmin = true;
    }
  }

  if (!isAdmin) {
    res.status(403).json({ error: 'Administrator privileges required.' });
    return;
  }

  req.adminUser = { id: user.id, email };
  next();
}

async function startServer(): Promise<void> {
  const app = express();
  app.set('trust proxy', true);
  app.use(express.json({ limit: '1mb' }));

  // 1. Health & Configuration Status (never exposes secret values)
  app.get('/api/config/status', (_req, res) => {
    const missingVars: string[] = [];
    if (!hasValidSupabaseUrl) missingVars.push('VITE_SUPABASE_URL');
    if (SUPABASE_ANON_KEY.length <= 10) missingVars.push('VITE_SUPABASE_ANON_KEY');
    if (SUPABASE_SERVICE_ROLE_KEY.length <= 10) missingVars.push('SUPABASE_SERVICE_ROLE_KEY');

    res.json({
      supabaseConfigured: isPublicSupabaseConfigured,
      serverAdminReady: isServerAdminConfigured,
      missingVars,
    });
  });

  // 2. Verify Admin Role & Bootstrap ADMIN_INITIAL_EMAIL
  app.post('/api/admin/verify', requireAdmin, (req: AuthenticatedRequest, res) => {
    res.json({
      isAdmin: true,
      email: req.adminUser?.email || '',
    });
  });

  // 3. Authenticated Admin Media Upload (Collections, Gallery, Brand Logo)
  app.post(
    '/api/admin/upload',
    requireAdmin,
    upload.single('file'),
    async (req: AuthenticatedRequest, res) => {
      try {
        if (!supabaseAdmin) {
          res.status(503).json({ error: 'Supabase storage is not configured.' });
          return;
        }
        const file = req.file;
        if (!file) {
          res.status(400).json({ error: 'No image file provided.' });
          return;
        }
        if (!hasValidImageMagicBytes(file.buffer, file.mimetype)) {
          res.status(400).json({
            error: 'Uploaded file does not match a valid JPG, PNG, or WEBP image.',
          });
          return;
        }

        const folderRaw = String(req.body?.folder || 'general');
        const folder = ['collections', 'gallery', 'branding'].includes(folderRaw)
          ? folderRaw
          : 'general';
        const ext = extensionForMime(file.mimetype);
        const objectPath = `${folder}/${Date.now()}-${crypto.randomBytes(6).toString('hex')}.${ext}`;

        const { error: uploadError } = await supabaseAdmin.storage
          .from('fashion-media')
          .upload(objectPath, file.buffer, {
            contentType: file.mimetype,
            upsert: false,
          });

        if (uploadError) {
          res.status(500).json({ error: uploadError.message });
          return;
        }

        const { data: urlData } = supabaseAdmin.storage
          .from('fashion-media')
          .getPublicUrl(objectPath);

        res.json({
          publicUrl: urlData.publicUrl,
          path: objectPath,
        });
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Image upload failed.';
        res.status(400).json({ error: msg });
      }
    }
  );

  // 4. Public Customer Order Submission (with optional reference image upload)
  app.post('/api/orders', upload.single('referenceImage'), async (req, res) => {
    try {
      if (!supabaseAdmin) {
        res.status(503).json({
          error: 'Online order storage is not yet configured. Please configure Supabase or submit directly via WhatsApp.',
          code: 'SUPABASE_NOT_CONFIGURED',
        });
        return;
      }

      const customerName = String(req.body?.customer_name || '').trim();
      const phone = String(req.body?.phone || '').trim();
      const email = String(req.body?.email || '').trim();
      const outfitCategory = String(req.body?.outfit_category || '').trim();
      const description = String(req.body?.description || '').trim();
      const fabric = String(req.body?.fabric || '').trim();
      const measurements = String(req.body?.measurements || '').trim();
      const completionDate = String(req.body?.completion_date || '').trim();
      const agreedPrivacy = String(req.body?.agreed_privacy || '') === 'true';

      if (!agreedPrivacy) {
        res.status(400).json({ error: 'Please agree to the privacy policy before submitting.' });
        return;
      }
      if (customerName.length < 2 || customerName.length > 120) {
        res.status(400).json({ error: 'Please provide your full name.' });
        return;
      }
      if (phone.length < 7 || phone.length > 30) {
        res.status(400).json({ error: 'Please provide a valid phone number.' });
        return;
      }
      if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        res.status(400).json({ error: 'Please provide a valid email address.' });
        return;
      }
      if (!outfitCategory || outfitCategory.length > 100) {
        res.status(400).json({ error: 'Please select an outfit category.' });
        return;
      }
      if (description.length < 5 || description.length > 2500) {
        res.status(400).json({ error: 'Please describe your desired outfit.' });
        return;
      }

      let referenceImageUrl: string | null = null;
      if (req.file) {
        if (!hasValidImageMagicBytes(req.file.buffer, req.file.mimetype)) {
          res.status(400).json({
            error: 'Reference image must be a valid JPG, PNG, or WEBP file.',
          });
          return;
        }
        const ext = extensionForMime(req.file.mimetype);
        const objectPath = `references/${Date.now()}-${crypto.randomBytes(6).toString('hex')}.${ext}`;
        const { error: refUploadErr } = await supabaseAdmin.storage
          .from('order-references')
          .upload(objectPath, req.file.buffer, {
            contentType: req.file.mimetype,
            upsert: false,
          });
        if (refUploadErr) {
          res.status(500).json({ error: 'Failed to store reference design image.' });
          return;
        }
        const { data: urlData } = supabaseAdmin.storage
          .from('order-references')
          .getPublicUrl(objectPath);
        referenceImageUrl = urlData.publicUrl;
      }

      const orderReference = generateOrderReference();
      const { data: inserted, error: insertError } = await supabaseAdmin
        .from('orders')
        .insert({
          order_reference: orderReference,
          customer_name: customerName,
          phone,
          email: email || null,
          outfit_category: outfitCategory,
          description,
          fabric: fabric || null,
          measurements: measurements || null,
          completion_date: completionDate || null,
          reference_image_url: referenceImageUrl,
          status: 'New',
        })
        .select('id, order_reference, customer_name, outfit_category, created_at')
        .single();

      if (insertError) {
        res.status(500).json({ error: insertError.message });
        return;
      }

      res.status(201).json({ order: inserted });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to submit order.';
      res.status(400).json({ error: msg });
    }
  });

  // Multer error handler
  app.use((err: Error, _req: Request, res: Response, next: NextFunction) => {
    if (err instanceof multer.MulterError) {
      if (err.code === 'LIMIT_FILE_SIZE') {
        res.status(400).json({ error: 'Image size must not exceed 5MB.' });
        return;
      }
      res.status(400).json({ error: err.message });
      return;
    }
    if (err) {
      res.status(400).json({ error: err.message });
      return;
    }
    next();
  });

  // Vite dev middleware or production static build
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Victor Fashion Empire server running on port ${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
