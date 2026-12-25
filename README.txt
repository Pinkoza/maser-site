Maser Construction static site

DEPLOY (Vercel)
Vercel builds this GitHub repo. Every branch gets a preview link. Merging to
main updates maserconstruction.com. There is no build step.
DNS is at Domain.com. Email is Google Workspace, so leave the MX records alone.

EDIT
Pages are plain HTML files in folders (services/, resources/, areas/, ...).
Shared styles: assets/style.css. Menu and form script: assets/site.js.
If you add or remove a page, update sitemap.xml.

CONTACT FORM (one-time setup)
The form is sent by api/contact.mjs through Resend (resend.com).
1. Create a free Resend account using contact@maserconstruction.com. Until a
   domain is verified, Resend only delivers to the account's own address, so
   it must be that one.
2. In Resend, create an API key with "Sending access".
3. In Vercel, open the project, Settings, Environment Variables. Add
   RESEND_API_KEY with that key, for Production and Preview. Then redeploy.
4. Send a test from a phone, and one with a file attached. Check spam too.
Later, for better delivery: verify maserconstruction.com in Resend, then set
CONTACT_FROM to: Maser Construction website <website@maserconstruction.com>
Until this is done, the form offers visitors a ready-written email instead.
Files are limited to 4 MB in total because Vercel accepts 4.5 MB per request.
Never put the key in this repo. It is public.
