## Development Workflow

This project follows a structured branching strategy:

- **development**: Main branch for active development. All feature work should be done here.
- **test**: Testing branch. Code from development is merged here for quality assurance and testing.
- **production**: Production branch. Only stable, tested code from the test branch is merged here.

### Workflow Steps

1. Work on features and fixes in the **development** branch
2. Test your changes thoroughly in the **test** branch
3. Once testing is successful, merge into the **production** branch

This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploying to Production (launch.usdegrees.com)

The live site runs on our own server (not Vercel). Pushing code to GitHub does **not** update the site by itself. You have to run the deploy script on the server.

### How it works (in one minute)

| What | Where |
|------|-------|
| Server | `root@2.25.110.253` |
| Code on the server | `/var/www/usdegrees/web` |
| Branch that goes live | `production` |
| Process manager (PM2) app name | `usdegrees-web` (runs on port 3000) |
| Production settings | `/var/www/usdegrees/web/.env.production` (on the server only, never in Git) |
| Deploy script | `/root/deploy-frontend.sh` |

nginx receives visits to `launch.usdegrees.com` and passes them to the app on port 3000. The app is a Next.js "standalone" build. The server keeps serving the **old build** until you rebuild it, even after you pull new code. The deploy script does the rebuild for you.

### Before you start

- Ask your lead to add your SSH key to the server. You can't deploy without it.
- Your changes must already be merged into `production` on GitHub (see the workflow at the top of this file).
- Check that the code builds on your own machine first:

  ```bash
  npm ci
  npm run typecheck
  npm run build
  ```

  If any of these fail on your machine, they will fail on the server too. Fix them first.

### Step-by-step deploy

**Step 1: Merge your work into `production` and push it.**

```bash
git checkout production
git pull origin production
git merge test            # or the branch your lead approved
git push origin production
```

**Step 2: Connect to the server.**

```bash
ssh root@2.25.110.253
```

**Step 3: Run the deploy script.**

```bash
/root/deploy-frontend.sh
```

It takes a few minutes. The site may be slow for a minute or two while it builds. The script does this, in order:

1. Stops if someone has changed files directly on the server, or if `.env.production` is missing.
2. Pulls the latest `production` branch.
3. Installs packages (`npm ci`).
4. Backs up the current live build.
5. Builds the new version. **If the build fails, it puts the old build back and stops.** The site stays up.
6. Restarts the app with PM2.
7. Checks that the site responds. **If it doesn't, it puts the old build back and restarts again.**
8. Prints the commit and `BUILD_ID` that are now live.

**Step 4: Read the last lines of the output.**

- It printed the live commit and exited normally: the deploy worked. Go to Step 5.
- It said it **rolled back**: your new code is not live, and the old version is still running. Copy the output and send it to your lead.
- It said the **rollback also failed** or the **site is likely down**: tell your lead **immediately**.

**Step 5: Check the live site.**

1. Open https://launch.usdegrees.com in a private/incognito window.
2. Click through the pages you changed, plus `/search`, `/compare` and `/profile`.
3. Check that the live commit is the one you pushed:

   ```bash
   cd /var/www/usdegrees/web && git log -1 --oneline
   ```

4. Check the app logs for errors:

   ```bash
   pm2 logs usdegrees-web --lines 50 --nostream
   ```

**Step 6: Log out of the server.**

```bash
exit
```

### Useful commands on the server

```bash
pm2 list                                     # are the apps "online"?
pm2 logs usdegrees-web --lines 100 --nostream  # recent logs
pm2 restart usdegrees-web                    # restart without rebuilding
```

### Common problems

| Problem | What to do |
|---------|------------|
| Site still shows the old version | Did you push to `production` **and** run the script? Hard-refresh the page (Ctrl+Shift+R). |
| Script says "local changes" | Someone edited files on the server. Don't delete them. Run `git status`, then ask your lead. |
| Build fails on the server | Run `npm run build` on your machine. Fix the error, push again, and re-run the script. |
| A new `NEXT_PUBLIC_*` setting doesn't work | These are baked in at build time. Ask your lead to add it to `.env.production` on the server, then re-run the script. |

### Rules

- **Never** edit code directly on the server. Change it in Git, push, then deploy.
- **Never** print, copy or commit `.env.production`. It contains keys.
- **Never** run `npm audit fix --force` on the server.
- The GitHub Actions "Deploy" workflow does **not** deploy to this server right now. Always use the script.
- The API is a separate repo (`usdegrees-api`) with its own deploy script. If your change also needs API changes, deploy the API too.
