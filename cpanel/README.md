# Remote cPanel Storage Bridge Setup (`iconfurnituree.com`)

Use this guide to store uploaded product images on your **`https://iconfurnituree.com/`** cPanel server while running the Next.js website locally (`http://localhost:3000`) or on another host.

## 1. Upload the Bridge Script to `iconfurnituree.com` cPanel
1. Log in to **cPanel -> File Manager** for `iconfurnituree.com`.
2. Open the **`public_html/`** folder.
3. Upload `cpanel/haire-cpanel-bridge.php` into **`public_html/haire-cpanel-bridge.php`**.
4. Edit `public_html/haire-cpanel-bridge.php` and set `$BRIDGE_SECRET` to the exact value of `CPANEL_REMOTE_API_SECRET` in your local `.env` file.
5. Make sure `public_html/` allows PHP execution and folder creation (`0755` permissions). The script will automatically create:
   - `public_html/assets/uploads/products/`
   - `public_html/assets/uploads/categories/`
   - `public_html/assets/uploads/documents/`
   - `public_html/assets/uploads/company/`
   - `public_html/assets/uploads/.htaccess` (prevents PHP/script execution inside uploaded folders).

## 2. Configure `.env` in This Next.js Project
```env
CPANEL_STORAGE_MODE="remote_http"
CPANEL_REMOTE_UPLOAD_URL="https://iconfurnituree.com/haire-cpanel-bridge.php"
CPANEL_REMOTE_API_SECRET="<same-secret-as-haire-cpanel-bridge.php>"
CPANEL_REMOTE_PUBLIC_BASE_URL="https://iconfurnituree.com/assets/uploads"
```

When switching to dedicated production cPanel Node.js hosting where Next.js runs on the same server disk, change `CPANEL_STORAGE_MODE="local"` and configure `CPANEL_UPLOAD_DIRECTORY`.
