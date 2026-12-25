Maser Construction static site

DEPLOY (Cloudflare Pages)
The contact form runs from functions/api/contact.js. Cloudflare does not run
functions from a dashboard folder or zip upload, so deploy one of these ways:
1. Connect this GitHub repo: Workers & Pages, Create, Pages, Connect to Git.
   No build command. Output directory: /
2. Or run: npx wrangler pages deploy . --project-name YOUR-PROJECT
3. Custom domains: add maserconstruction.com, then point DNS as Cloudflare instructs.
   Copy your existing MX records first so email keeps working.
4. Check that https works and http redirects to https.
5. In Google Search Console, add the domain and submit https://maserconstruction.com/sitemap.xml

EDIT
Pages are plain HTML files in folders (services/, resources/, areas/, ...).
Shared styles: assets/style.css. Menu and form script: assets/site.js.
If you add or remove a page, update sitemap.xml.

CONTACT FORM (one-time setup)
1. BEFORE step 2, look for a DNS record named _dmarc. If there is none,
   Cloudflare will add a strict one (p=reject), which can block normal email
   from this domain if that email is not signed. Add your own first:
   TXT  _dmarc  v=DMARC1; p=none;
2. Cloudflare, Compute, Email Service, Email Sending, Onboard Domain:
   maserconstruction.com. It adds records on subdomains, not your main MX.
3. Add contact@maserconstruction.com as a destination address in Email Service
   and click the link Cloudflare emails to it. Sending to it is then free.
4. Create an API token with only the "Email Sending: Edit" permission.
5. In the Pages project, Settings, Variables and Secrets, add
   CF_ACCOUNT_ID (text) and CF_EMAIL_TOKEN (secret), then redeploy.
6. Send a test from a phone, and one with a file attached.
Until this is done, the form offers visitors a ready-written email instead.
Never put the token in this repo. It is public.
