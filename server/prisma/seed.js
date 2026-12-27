const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcrypt');

const prisma = new PrismaClient();

const CATEGORIES = [
  { name: 'Frontend', slug: 'frontend', description: 'React, CSS, design systems, animations and everything the user sees.' },
  { name: 'Backend', slug: 'backend', description: 'APIs, databases, authentication, DevOps and server-side craft.' },
  { name: 'Career / Jobs in Morocco', slug: 'career-jobs', description: 'Hiring, internships, salaries, remote work and career growth.' },
  { name: 'Show Your Project', slug: 'show-your-project', description: 'Ship it, share it, get real feedback from the community.' },
  { name: 'General', slug: 'general', description: 'Tech news, meetups, off-topic banter and community announcements.' },
];

const USERS = [
  {
    username: 'yassine',
    email: 'yassine@devcasbah.ma',
    bio: 'Full-stack dev from Casablanca. Building community tools and drinking too much atay.',
    githubUrl: 'https://github.com/yassine',
    linkedinUrl: 'https://linkedin.com/in/yassine',
  },
  {
    username: 'salma',
    email: 'salma@devcasbah.ma',
    bio: 'Frontend engineer · React & design systems · Rabat. I care about pixels and performance.',
    githubUrl: 'https://github.com/salma',
    linkedinUrl: 'https://linkedin.com/in/salma',
  },
  {
    username: 'mehdi',
    email: 'mehdi@devcasbah.ma',
    bio: 'Backend developer. PostgreSQL apologist. Marrakech → remote.',
    githubUrl: 'https://github.com/mehdi',
  },
  {
    username: 'fatima',
    email: 'fatima@devcasbah.ma',
    bio: 'Self-taught dev from Agadir. Open-source contributor and Darija tech content creator.',
    githubUrl: 'https://github.com/fatima',
    linkedinUrl: 'https://linkedin.com/in/fatima',
  },
  {
    username: 'amine',
    email: 'amine@devcasbah.ma',
    bio: 'Engineering manager in Casablanca. We are hiring — DM me.',
    linkedinUrl: 'https://linkedin.com/in/amine',
  },
  {
    username: 'karim',
    email: 'karim@devcasbah.ma',
    bio: 'Security-minded full-stack dev. JWT cookies > localStorage.',
    githubUrl: 'https://github.com/karim',
  },
];

const daysAgo = (days, hours = 0) =>
  new Date(Date.now() - days * 24 * 60 * 60 * 1000 - hours * 60 * 60 * 1000);

const POSTS = [
  {
    title: 'Welcome to DevCasbah — introduce yourself here!',
    category: 'general',
    author: 'yassine',
    tags: ['community', 'intro'],
    days: 12,
    body: `Salam and welcome to **DevCasbah** 🇲🇦

This is a space for Moroccan developers — from Tangier to Dakhla, and everywhere in between — to ask questions, share projects, discuss tech news and actually network.

**A few house rules:**
- Be kind. Everyone was a beginner once.
- Search before posting a new thread.
- Share context: what you tried, what broke, what you expected.
- Self-promotion is welcome in *Show Your Project* — just tell us what you learned building it.

Drop a reply below: who are you, what do you build with, and what would you love to learn this year?

> *L'qalb dial developer, mzyan.*`,
  },
  {
    title: 'React 19: what are you actually using in production?',
    category: 'frontend',
    author: 'salma',
    tags: ['react', 'javascript'],
    days: 9,
    body: `We migrated one of our dashboards to React 19 last month. The new \`use\` hook and form actions cleaned up a lot of boilerplate, but we are still unsure about \`useOptimistic\` in complex lists.

What I am actually using today:

- **Actions + \`useActionState\`** for forms — less manual \`isSubmitting\` state.
- **\`useOptimistic\`** only for simple like buttons and counters.
- **\`ref\` as a prop** everywhere — goodbye \`forwardRef\`.
- Still holding off on the React Compiler until our lint rules are stricter.

What about you? Anyone running the compiler in production? Any horror stories with third-party libraries?`,
  },
  {
    title: 'Prisma vs raw SQL for a small Express API',
    category: 'backend',
    author: 'mehdi',
    tags: ['prisma', 'postgres', 'node'],
    days: 8,
    body: `I keep going back and forth on this for new projects, so here is my honest take after shipping three APIs with Prisma.

**Where Prisma wins**
- Migrations are boring in a good way.
- Relations and type safety save hours of debugging.
- \`include\` and nested writes are very pleasant for CRUD.

**Where raw SQL still wins**
- Complex aggregations and window functions. Prisma gets awkward fast.
- Bulk upserts where \`createMany\` does not fit.

My rule: **Prisma for 90% of CRUD, \`$queryRaw\` for analytics and heavy reports.** Just remember to parameterise raw queries — do not concatenate user input.

Has anyone tried Drizzle in production? Curious how the migration story feels compared to Prisma.`,
  },
  {
    title: 'Hiring: Junior Frontend Developer in Casablanca (Hybrid)',
    category: 'career-jobs',
    author: 'amine',
    tags: ['hiring', 'casablanca', 'frontend'],
    days: 6,
    body: `Our product team in Casablanca is growing and we are looking for a **junior frontend developer**.

**What you will work on**
- A React + TypeScript dashboard used by logistics teams across Morocco.
- Design system work alongside our product designer.
- Small backend tasks in Node when needed.

**What we look for**
- Solid HTML, CSS and JavaScript fundamentals.
- React basics: components, hooks, state.
- Git workflow basics (branches, PRs, reviews).
- Bonus: Tailwind, accessibility, French/English reading skills.

**Perks**
- Hybrid schedule (2–3 days on site in Maârif).
- Training budget and a mentor from day one.
- Real ownership — you ship to production in your first month.

Apply by replying here or via LinkedIn. Please include a GitHub link or portfolio, even if it is small.`,
  },
  {
    title: 'Show your project: Darija.dev — a coding glossary in Moroccan Darija',
    category: 'show-your-project',
    author: 'fatima',
    tags: ['showcase', 'darija', 'open-source'],
    days: 5,
    body: `I built **Darija.dev**, a small open-source glossary that explains programming terms in Moroccan Darija using Latin script and Arabic script side by side.

**Why?** My cousins wanted to learn to code but English documentation was a wall. Explaining *closure*, *API* or *race condition* in Darija made concepts click.

**Stack**
- React + Vite + Tailwind
- Content in JSON, contributions via pull requests
- Deployed on Vercel

**What I learned**
- Writing simple explanations is harder than writing code.
- RTL layout with mixed French/Arabic/English needs careful testing.
- Shipping imperfectly beats polishing forever.

Feedback on wording, missing terms, or the UI is very welcome. PRs are open!`,
  },
  {
    title: 'How do you handle auth in 2026? JWT cookies vs sessions',
    category: 'backend',
    author: 'karim',
    tags: ['auth', 'security', 'jwt'],
    days: 4,
    body: `Every few months this debate comes back, so let me make the case for **httpOnly cookies** over localStorage.

If you store a JWT in \`localStorage\`, any XSS bug on your site can steal it. An httpOnly cookie is invisible to JavaScript, so that whole class of attack disappears.

My current setup:

- Short-lived access token (15 min) + refresh token rotation.
- Both in \`httpOnly\`, \`SameSite=Lax\` cookies.
- CSRF protection via \`SameSite\` plus an origin check on mutating requests.
- Logout clears the cookie and revokes the refresh token server-side.

Sessions with a database are still a great option — especially if you need instant revocation. **The wrong answer is putting a long-lived JWT in localStorage and calling it a day.**

What does your team use?`,
  },
  {
    title: 'My journey from OFPPT to a remote frontend role',
    category: 'career-jobs',
    author: 'fatima',
    tags: ['career', 'remote', 'story'],
    days: 3,
    body: `Two years ago I finished OFPPT with no portfolio and a lot of impostor syndrome. Last month I signed a remote frontend contract with a startup in Berlin. Sharing what actually helped:

1. **Build in public.** I posted every small project on LinkedIn and DevCasbah. Three of my four interviews came from those posts.
2. **English, every day.** 30 minutes of reading docs out loud. My first interview was painful, the fifth was easy.
3. **Learn Git properly.** Branches, rebase, clear PR descriptions. Senior devs notice.
4. **Say yes to small paid gigs.** A 1500 MAD landing page taught me more about deadlines than any tutorial.
5. **Ask for referrals.** Moroccans are everywhere in tech — most are happy to help.

Remote work is not luck, but it is also not a straight line. Keep shipping, keep a public trail, and be patient.

Ask me anything about remote interviews or building a portfolio without a CS degree.`,
  },
  {
    title: 'Tailwind CSS tips for RTL layouts (Arabic / French mix)',
    category: 'frontend',
    author: 'salma',
    tags: ['tailwind', 'css', 'rtl'],
    days: 2,
    body: `We recently shipped an Arabic version of our app. Here are the small things that saved us:

- Use logical properties: \`ms-*\` / \`me-*\` / \`ps-*\` / \`pe-*\` instead of \`ml-*\` / \`mr-*\`.
- Toggle \`dir="rtl"\` on \`<html>\` and let the browser handle most of it.
- Use \`text-start\` / \`text-end\` instead of \`text-left\` / \`text-right\`.
- Flip directional icons with \`rtl:-scale-x-100\` or \`rtl:rotate-180\`.
- Pick fonts that support both Arabic and Latin well — we use IBM Plex Sans Arabic alongside Inter.

What are your RTL gotchas? Especially curious about markdown editors and code blocks, which are a nightmare in RTL pages.`,
  },
];

const COMMENTS = {
  'Welcome to DevCasbah — introduce yourself here!': [
    { author: 'salma', body: 'Salam! Salma from Rabat, frontend engineer. Goal this year: get comfortable with testing and finally learn Rust for fun.', days: 11 },
    { author: 'mehdi', body: 'Mehdi, backend from Marrakech. I want to get better at system design and database performance.', days: 11 },
    { author: 'fatima', body: 'Fatima from Agadir! Excited to have a Moroccan dev space that is not just a Facebook group.', days: 10 },
  ],
  'React 19: what are you actually using in production?': [
    { author: 'mehdi', body: 'We use useActionState for our settings forms and it removed ~80 lines of boilerplate. Still scared of the compiler on a 3-year-old codebase.', days: 8 },
    { author: 'yassine', body: 'Using ref as a prop alone was worth the upgrade. We had forwardRef wrappers everywhere.', days: 8 },
  ],
  'Prisma vs raw SQL for a small Express API': [
    { author: 'karim', body: 'Agreed on the 90/10 rule. Also check your indexes — Prisma will not tell you when a findMany is doing a seq scan on 2M rows.', days: 7 },
    { author: 'salma', body: 'We tried Drizzle on one service. Feels closer to SQL and lighter to generate, but Prisma Studio and migrations are still nicer for juniors.', days: 6 },
  ],
  'Hiring: Junior Frontend Developer in Casablanca (Hybrid)': [
    { author: 'fatima', body: 'Is the role open to candidates from other cities who can relocate? Sharing with my OFPPT group either way!', days: 5 },
    { author: 'amine', body: 'Yes, relocation support is possible for the right candidate. Thanks for sharing!', days: 5 },
  ],
  'Show your project: Darija.dev — a coding glossary in Moroccan Darija': [
    { author: 'salma', body: 'This is lovely! The UI is clean and the explanations are spot on. Small suggestion: add a search shortcut (/).', days: 4 },
    { author: 'yassine', body: 'Bravo Fatima. Sending this to my little brother who is learning JS.', days: 4 },
    { author: 'karim', body: 'Could you add terms around security like XSS and CSRF? Would love to link to it in my talks.', days: 3 },
  ],
  'How do you handle auth in 2026? JWT cookies vs sessions': [
    { author: 'mehdi', body: 'Sessions + Redis on the server, httpOnly cookie on the client. Revocation is one DELETE and I sleep well.', days: 3 },
    { author: 'salma', body: 'SameSite=Lax + origin check saved us from adding CSRF tokens to every form. Good reminder about short-lived access tokens.', days: 3 },
  ],
  'My journey from OFPPT to a remote frontend role': [
    { author: 'yassine', body: 'Congrats! The build-in-public part is so underrated here. How did you handle time zones with Berlin?', days: 2 },
    { author: 'fatima', body: 'They are only one hour behind in winter, so it is basically the same schedule. Async communication in writing is the real skill.', days: 2 },
  ],
  'Tailwind CSS tips for RTL layouts (Arabic / French mix)': [
    { author: 'fatima', body: 'Code blocks: force dir="ltr" on the pre element and set text-align: left. Saved us hours of confusing bracket placement.', days: 1 },
  ],
};

async function main() {
  console.log('Seeding categories...');
  for (const category of CATEGORIES) {
    await prisma.category.upsert({
      where: { slug: category.slug },
      update: { name: category.name, description: category.description },
      create: category,
    });
  }

  if (process.env.SEED_DEMO_DATA === 'false') {
    console.log('SEED_DEMO_DATA=false — skipping demo users and posts.');
    return;
  }

  const existingPosts = await prisma.post.count();
  if (existingPosts > 0) {
    console.log(`Database already has ${existingPosts} posts — skipping demo content.`);
    return;
  }

  console.log('Seeding demo users...');
  const passwordHash = await bcrypt.hash('password123', 10);
  const usersByUsername = {};
  for (const user of USERS) {
    const created = await prisma.user.upsert({
      where: { email: user.email },
      update: {},
      create: { ...user, passwordHash, createdAt: daysAgo(30) },
    });
    usersByUsername[user.username] = created;
  }

  const categories = await prisma.category.findMany();
  const categoriesBySlug = Object.fromEntries(categories.map((c) => [c.slug, c]));

  console.log('Seeding demo posts, comments and likes...');
  for (const post of POSTS) {
    const createdPost = await prisma.post.create({
      data: {
        title: post.title,
        body: post.body,
        createdAt: daysAgo(post.days),
        updatedAt: daysAgo(post.days),
        authorId: usersByUsername[post.author].id,
        categoryId: categoriesBySlug[post.category].id,
        tags: {
          create: post.tags.map((name) => ({
            tag: { connectOrCreate: { where: { name }, create: { name } } },
          })),
        },
      },
    });

    // Likes on the post from every other seeded user (rotating subset for variety)
    const usernames = Object.keys(usersByUsername);
    const likers = usernames.filter((name) => name !== post.author);
    const take = Math.max(2, likers.length - (post.days % 3));
    const postLikes = likers.slice(0, take);
    for (const username of postLikes) {
      await prisma.like.create({
        data: {
          userId: usersByUsername[username].id,
          postId: createdPost.id,
          createdAt: daysAgo(Math.max(0, post.days - 1)),
        },
      });
    }

    const comments = COMMENTS[post.title] || [];
    for (const comment of comments) {
      const createdComment = await prisma.comment.create({
        data: {
          body: comment.body,
          postId: createdPost.id,
          authorId: usersByUsername[comment.author].id,
          createdAt: daysAgo(comment.days),
        },
      });

      // A like or two on some comments
      const commentLikers = usernames.filter((name) => name !== comment.author).slice(0, 1);
      for (const username of commentLikers) {
        await prisma.like.create({
          data: {
            userId: usersByUsername[username].id,
            commentId: createdComment.id,
            createdAt: daysAgo(comment.days),
          },
        });
      }
    }
  }

  const totalPosts = await prisma.post.count();
  const totalComments = await prisma.comment.count();
  console.log(`Seeded ${USERS.length} users, ${totalPosts} posts and ${totalComments} comments.`);
  console.log('Demo login → yassine@devcasbah.ma / password123');
}

main()
  .catch((err) => {
    console.error('Seed failed:', err);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
