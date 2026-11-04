# Private asset archive

The 87 rights-review assets in `private-assets/archive/` are deliberately excluded from Git and from the public site bundle. Production copies are stored in the site's private R2 bucket and are available only through authenticated owner/admin routes.

To restore the local archive, extract the supplied DJ YS brand kit into `private-assets/archive/` without renaming the files. Then seed the authenticated R2 library with:

```powershell
$env:DJYS_SITE_URL = "https://dj-ys-official.johnnyc1237.chatgpt.site"
$env:DJYS_SITES_AUTH = "<short-lived Sites authorization token>"
npm run seed:private-assets
```

Never copy rights-review files into `public/`. Only the explicitly approved public poster/reel pairs belong in `public/media/archive/`.
