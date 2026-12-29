# SoCal OpenRoster

A web platform that connects Southern California club players and coaches. Players can create profiles with team/level/position information, upload highlight media, and message coaches. Coaches can create team profiles, post tryout dates and guest-player needs, and message players.

## Features

### Core Features
- ✅ **User Authentication**: Email/password sign-up with email verification
- ✅ **Role-Based Access**: Separate profiles for Players and Coaches
- ✅ **Parents**: One sign-in for several children, each with their own player profile, games and messages (`lib/family.ts`)
- ✅ **Member Home** (`/home`): Where members land after signing in, with their next game, messages and tryouts or players near them
- ✅ **Player Profiles**: Team, position, level, age group, contact info, and media uploads
- ✅ **Coach Profiles**: Club, team name, level, record, contact info, and media uploads
- ✅ **Public Directories**: Searchable player and coach directories with filters
- ✅ **Coach Posts**: Tryout announcements and guest player needs
- ✅ **In-Site Messaging**: Real-time messaging between users with read receipts
- ✅ **Email Verification**: Profiles become visible and messaging unlocks after verification

### Filtering & Search
- Search players by age group, level, position
- Search coaches/teams by level
- Sort by newest or most active
- Full-text search on names, teams, clubs

### User Permissions
- **Players**: Can create profiles, upload media, message coaches
- **Parents**: Can do what players can, for each of their children
- **Coaches**: Can create profiles, post tryouts/needs, message players
- **Visitors**: Can browse/search public profiles and coach posts (must sign in to message)

## Tech Stack

- **Frontend**: Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS
- **Backend**: Next.js API Routes
- **Database**: PostgreSQL with Prisma ORM
- **Authentication**: NextAuth.js (Auth.js)
- **Real-time**: Pusher (configured but optional for MVP)
- **Styling**: Tailwind CSS with custom SoCal color palette (red #D21F3C, blue #1A56DB)

## Getting Started

### Prerequisites
- Node.js 20.9+ and npm/yarn
- PostgreSQL database
- (Optional) AWS S3 for media uploads
- (Optional) Email service (Resend, SendGrid) for verification emails

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/kamranyash/Soccer-Communication.git
   cd Soccer-Communication
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   Create a `.env` file in the root directory:
   ```env
   DATABASE_URL="postgresql://user:password@localhost:5432/socal_openroster"
   NEXTAUTH_URL="http://localhost:3000"
   NEXTAUTH_SECRET="your-secret-key-here"
   
   # Google sign-in works on socal-or.org without either. Set your own to try it elsewhere.
   GOOGLE_CLIENT_ID=""
   GOOGLE_CLIENT_SECRET=""
   
   # Email (for verification)
   EMAIL_SERVER_HOST="smtp.example.com"
   EMAIL_SERVER_PORT=587
   EMAIL_SERVER_USER="your-email@example.com"
   EMAIL_SERVER_PASSWORD="your-password"
   EMAIL_FROM="noreply@socalopenroster.com"
   
   # AWS S3 (optional - for media uploads)
   AWS_ACCESS_KEY_ID="your-access-key"
   AWS_SECRET_ACCESS_KEY="your-secret-key"
   AWS_REGION="us-west-2"
   AWS_S3_BUCKET_NAME="socal-openroster-media"
   
   # Pusher (optional - for real-time messaging)
   PUSHER_APP_ID="your-app-id"
   PUSHER_KEY="your-key"
   PUSHER_SECRET="your-secret"
   PUSHER_CLUSTER="us2"
   ```

4. **Set up the database**
   ```bash
   npx prisma generate
   npx prisma db push
   ```

   `npm run build` also runs `prisma/additions.sql`, which adds the pickup, scrimmage, tournament,
   profile photo, visitor counter, tryout alert and admin tables to a live database that doesn’t have them yet. It only ever adds, so it’s safe to repeat.

5. **Run the development server**
   ```bash
   npm run dev
   ```

6. **Open your browser**
   Navigate to [http://localhost:3000](http://localhost:3000)

## Project Structure

```
/
├── app/                    # Next.js app directory
│   ├── api/               # API routes
│   │   ├── auth/         # Authentication endpoints
│   │   ├── players/      # Player-related endpoints
│   │   ├── coaches/      # Coach-related endpoints
│   │   ├── posts/        # Post-related endpoints
│   │   └── messages/     # Messaging endpoints
│   ├── auth/             # Authentication pages
│   ├── players/          # Player directory and profiles
│   ├── coaches/          # Coach directory and profiles
│   ├── posts/            # Coach posts pages
│   ├── messages/         # Messaging interface
│   └── profile/          # User profile management
├── components/           # Reusable React components
├── lib/                  # Utility functions and configurations
├── prisma/              # Prisma schema and migrations
└── types/               # TypeScript type definitions
```

## Database Schema

The application uses Prisma with PostgreSQL. Key models:
- `User`: Authentication and role management
- `PlayerProfile`: Player information and media
- `CoachProfile`: Coach information, posts, and media
- `Post`: Tryout and guest player announcements
- `Conversation` & `Message`: In-site messaging
- `MediaAsset`: Uploaded videos and links
- `ProfilePhoto`: Profile pictures, served from `/api/photo/<id>`. Players' are only for signed-in members
- `PickupGame` & `PickupPlayer`: Pickup games and who's in
- `Scrimmage` & `ScrimmageAsk`: Scrimmages between coaches, hidden from everyone else
- `Tournament` & `TournamentEntry`: Tournaments coaches post, and who's going to any tournament
- `Admin`: Who may open `/admin`
- `Tally`: Daily totals for the visitor counter
- `Favorite`: Saved profiles/posts
- `Report`: User reporting system
- `Activity`: Activity tracking for sorting

Tournaments found on hosts' own websites live in `data/tournaments.json`. After editing it, run
`node scripts/check-tournaments.mjs`.

## Admin

- `/admin`: totals, who came back, what's on the site, charts for the last 30 days, newest sign-ups and posts
- `/admin/users`: everyone with an account, with search, filters and sorting. Each opens a page with all they gave us,
  posted and joined, where an admin can also delete the account or make it an admin.
- `/admin/posts`: everything members posted
- `/admin/visitors`: visitor numbers

Admins have an Admin link in the menu once signed in. Everyone else, signed in or not, gets "page not found". Every
admin page has to start with `requireAdmin`. The queries are in `lib/admin-data.ts`, which must never return what a message says or who it went to.

`User.lastSeenAt` is when a member last opened a page while signed in. `/api/me` saves it, at most every ten minutes.

The owner's account unlocks it by opening the private `/numbers/<key>` link while signed in with the owner's
verified email address. `OWNER` in `lib/admin.ts` is the HMAC-SHA256 of that address in lower case, made with the link's
key. For a new key or a new owner, replace it, and delete old rows from the `Admin` table.

To add another admin, have them sign up and verify their email, then open them in `/admin/users` and choose Make admin.
The same place removes them. Never put an admin's address in the code, which is public.

Every admin gets an email when a new coach has verified their email and needs approving, and when someone sends a report
(`lib/admin-email.ts`). At most 10 of each go out a day. They leave out what the person wrote in the report.

`/privacy` tells members what this page shows. Change both together.

## Visitor Counter

`components/Counter.tsx` tells `/api/count` when a page is opened, and `lib/tally.ts` adds one to that day's totals.
There are no cookies, IDs or IP addresses, and `/privacy` promises that, so change both together. Search engines and
automated browsers aren't counted.

The totals are on a private page at `/numbers/<key>`. Only the key's SHA-256 is in the code. If the link is lost, make a
new random key and replace `KEY_SHA256` in `lib/tally.ts`. Opening the page also stops that device from being counted.

## Tryout Emails

Players and parents can ask for an email when a new tryout fits an age group, region and boys or girls teams.

- `vercel.json` runs `app/api/alerts/run` every day at 4 PM Pacific, after the morning's tryout search. It has no public address.
  To send right away, open the project on Vercel, then Schedules, then `tryout-alerts`, then Run.
- `lib/alerts.ts` decides what's new for each person. A tryout from `data/tryouts.json` is new from the first time the live
  site has it, and a coach's post from when it was posted.
- At most 60 emails go out a day, because Resend's free plan stops at 100 and sign-ups need some. The rest go the next day.
  Raise `EMAILS_A_DAY` in `lib/alerts.ts` on a bigger plan.

## Search

- `public/googled867807e5e13d90b.html` proves to Google Search Console who owns the site. Leave it there.
- `public/1fb15576f23decb5a16e9a6468abe730.txt` proves to Bing who owns the site. Leave it there. The key isn't a secret.
  The daily runs tell Bing about new, changed and removed tryouts and articles with `node scripts/tell-bing.mjs <commit>`.
  For any other page, run this with its address after `url=`:
  `curl "https://www.bing.com/indexnow?url=https://socal-or.org/posts&key=1fb15576f23decb5a16e9a6468abe730"`
- Lists with nothing on them (`/players`, `/pickup`, a region) are kept out of search results and the sitemap until
  something is posted. `/scrimmages` always is, because only coaches can open it.
- Photos are made at the widths listed in `lib/photos.ts`. Browsers keep them for a month, so a changed photo needs a new name.

## Future Enhancements (Phase 2)

- Save/favorite profiles
- Export contact CSV
- Optional coach references/reviews
- Map view for tryouts
- Enhanced media upload with video processing
- Push notifications
- Advanced search with multiple filters
- Profile views tracking

## Contributing

This is a private project, but suggestions and feedback are welcome!

## License

Private - All rights reserved

## Support

For issues or questions, please contact the project maintainer.

