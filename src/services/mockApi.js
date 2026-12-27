/**
 * LocalStorage-backed mock API mirroring the exact Express + MongoDB contract.
 * Enabled when VITE_USE_MOCK=true (default during frontend preview).
 */

const USERS_KEY = 'tp_mock_users_v1';
const POSTS_KEY = 'tp_mock_posts_v1';
const SESSION_TOKEN_KEY = 'tp_token';
const SESSION_USER_KEY = 'tp_user';

const now = Date.now();
const minsAgo = (m) => new Date(now - m * 60 * 1000).toISOString();
const hoursAgo = (h) => new Date(now - h * 60 * 60 * 1000).toISOString();
const daysAgo = (d) => new Date(now - d * 24 * 60 * 60 * 1000).toISOString();

/**
 * Visual profile metadata lookup (UI-only decoration so API post shape stays clean).
 */
export const USER_DIRECTORY_META = {
  'Sravani Kakun': {
    handle: '@k4jou',
    tier: 'Gold',
    level: 3,
    boosted: true,
    avatar: '/src/assets/images/avatar_creator_one_1798373245085.jpg',
    cropScale: true,
  },
  'Ayush Rana': {
    handle: '@ranafse9',
    tier: 'Platinum',
    level: 4,
    avatar: '/src/assets/images/avatar_creator_two_1798373245592.jpg',
  },
  'Akiiki Muto': {
    handle: '@babyoy5mvk',
    tier: 'Gold',
    level: 3,
    avatar: '/src/assets/images/avatar_creator_three_1798373244904.jpg',
  },
  'Kelley Osborne': {
    handle: '@osborn2gcw',
    tier: 'Platinum',
    level: 5,
    avatar: '/src/assets/images/avatar_creator_one_1798373245085.jpg',
    cropScale: true,
  },
  'Edegbor Lucky': {
    handle: '@edegbox94r',
    tier: 'Silver',
    level: 2,
    avatar: '/src/assets/images/avatar_creator_two_1798373245592.jpg',
  },
  'Priya Verma': {
    handle: '@priyav24',
    tier: 'Gold',
    level: 4,
    boosted: true,
  },
  'Marcus Chen': {
    handle: '@marcusc88',
    tier: 'Platinum',
    level: 6,
  },
};

export const SUGGESTED_USERS_MOCK = [
  {
    id: 'sug-1',
    name: 'Kelley Osborne',
    handle: '@osborn2gcw',
    avatar: '/src/assets/images/avatar_creator_one_1798373245085.jpg',
    cropScale: true,
    role: 'Top Reviewer',
  },
  {
    id: 'sug-2',
    name: 'Edegbor Lucky',
    handle: '@edegbox94r',
    avatar: '/src/assets/images/avatar_creator_two_1798373245592.jpg',
    role: 'Task Creator',
  },
  {
    id: 'sug-3',
    name: 'Akiiki Muto',
    handle: '@babyoy5mvk',
    avatar: '/src/assets/images/avatar_creator_three_1798373244904.jpg',
    role: 'Community Host',
  },
  {
    id: 'sug-4',
    name: 'Meera Nair',
    handle: '@meeranair7',
    avatar: '',
    role: 'Survey Pro',
  },
  {
    id: 'sug-5',
    name: 'Daniel Ortiz',
    handle: '@dortiz_dev',
    avatar: '',
    role: 'Beta Tester',
  },
];

export const SPOTLIGHT_PLATFORMS = [
  {
    id: 'ishopfor-ipsos',
    name: 'iShopFor Ipsos',
    category: 'Earning',
    rating: '4.7',
    members: 1420,
    messages: 84,
    description:
      'Users can earn by visiting shops, restaurants and showrooms, checking customer service and submitting reports with photos.',
    accent: '#2563EB',
  },
  {
    id: 'usertesting-hub',
    name: 'Usability Pulse',
    category: 'Research',
    rating: '4.8',
    members: 960,
    messages: 52,
    description:
      'Record quick 10-minute walkthroughs for new mobile apps and share honest feedback to unlock instant payouts.',
    accent: '#7C3AED',
  },
  {
    id: 'fieldcheck-pro',
    name: 'FieldCheck Daily',
    category: 'Microtasks',
    rating: '4.5',
    members: 685,
    messages: 31,
    description:
      'Complete neighborhood store audits, verify shelf availability, and redeem verified points directly to your wallet.',
    accent: '#0EA5E9',
  },
];

const SEED_USERS = [
  {
    _id: 'u-demo',
    username: 'Demo Creator',
    email: 'demo@taskplanet.app',
    password: 'password123',
  },
  {
    _id: 'u-1',
    username: 'Sravani Kakun',
    email: 'sravani@taskplanet.app',
    password: 'password123',
  },
  {
    _id: 'u-2',
    username: 'Ayush Rana',
    email: 'ayush@taskplanet.app',
    password: 'password123',
  },
  {
    _id: 'u-3',
    username: 'Akiiki Muto',
    email: 'akiiki@taskplanet.app',
    password: 'password123',
  },
];

const SEED_POSTS = [
  {
    _id: 'p-1',
    user: { _id: 'u-1', username: 'Sravani Kakun' },
    text: 'Just crossed 1,500 points on TaskPlanet this week! Consistency really pays off when you complete the daily check-ins and share honest reviews with the community. Drop your current streak below so we can cheer each other on!',
    imageUrl: '',
    likes: [
      { userId: 'u-2', username: 'Ayush Rana' },
      { userId: 'u-3', username: 'Akiiki Muto' },
      { userId: 'u-4', username: 'alice' },
      { userId: 'u-5', username: 'bob' },
      { userId: 'u-6', username: 'Priya Verma' },
    ],
    comments: [
      {
        userId: 'u-2',
        username: 'Ayush Rana',
        text: 'Congrats! Currently on a 9-day streak myself.',
        createdAt: hoursAgo(2),
      },
      {
        userId: 'u-3',
        username: 'Akiiki Muto',
        text: 'Keep the momentum rolling, that is awesome!',
        createdAt: minsAgo(48),
      },
      {
        userId: 'u-6',
        username: 'Priya Verma',
        text: 'Inspiring! Just finished my morning tasks too.',
        createdAt: minsAgo(18),
      },
    ],
    createdAt: minsAgo(4),
  },
  {
    _id: 'p-2',
    user: { _id: 'u-2', username: 'Ayush Rana' },
    text: 'Late-night focus session wrapping up our new community task tracker UI. Clean spacing, dark mode contrast, and warm espresso make all the difference when shipping polished interfaces.\n\nQuick tip for fellow builders: always test both dark and light modes side by side before pushing your build. You will catch subtle border contrast issues immediately and your users will thank you for the smooth eye comfort late at night!',
    imageUrl: '/src/assets/images/post_desk_setup_1798373246329.jpg',
    likes: [
      { userId: 'u-1', username: 'Sravani Kakun' },
      { userId: 'u-3', username: 'Akiiki Muto' },
      { userId: 'u-7', username: 'Marcus Chen' },
      { userId: 'u-4', username: 'alice' },
    ],
    comments: [
      {
        userId: 'u-7',
        username: 'Marcus Chen',
        text: 'That desk lighting is super cozy. Love the clean notebook setup too.',
        createdAt: minsAgo(36),
      },
      {
        userId: 'u-1',
        username: 'Sravani Kakun',
        text: 'Testing dark and light modes together is great advice!',
        createdAt: minsAgo(22),
      },
      {
        userId: 'u-5',
        username: 'bob',
        text: 'What lamp is that? Looks really clean.',
        createdAt: minsAgo(12),
      },
      {
        userId: 'u-3',
        username: 'Akiiki Muto',
        text: 'Can not wait to try the new tracker update.',
        createdAt: minsAgo(6),
      },
    ],
    createdAt: minsAgo(49),
  },
  {
    _id: 'p-3',
    user: { _id: 'u-3', username: 'Akiiki Muto' },
    text: 'Quick brain teaser for the feed: How many minutes are in five years? Guess without using a calculator first!',
    imageUrl: '',
    likes: [
      { userId: 'u-2', username: 'Ayush Rana' },
      { userId: 'u-5', username: 'bob' },
    ],
    comments: [
      {
        userId: 'u-4',
        username: 'alice',
        text: '2,628,000 if we ignore leap years!',
        createdAt: minsAgo(40),
      },
      {
        userId: 'u-2',
        username: 'Ayush Rana',
        text: 'Good catch on leap day — adds another 1,440 minutes!',
        createdAt: minsAgo(15),
      },
    ],
    createdAt: hoursAgo(1),
  },
  {
    _id: 'p-4',
    user: { _id: 'u-6', username: 'Priya Verma' },
    text: 'Blue-hour walk downtown right after submitting my mystery shopping report for iShopFor Ipsos. Honestly love tasks that get me out of the house to explore local cafés and showrooms.',
    imageUrl: '/src/assets/images/post_city_evening_1798373245821.jpg',
    likes: [
      { userId: 'u-1', username: 'Sravani Kakun' },
      { userId: 'u-2', username: 'Ayush Rana' },
      { userId: 'u-3', username: 'Akiiki Muto' },
      { userId: 'u-4', username: 'alice' },
      { userId: 'u-5', username: 'bob' },
      { userId: 'u-7', username: 'Marcus Chen' },
      { userId: 'u-8', username: 'Kelley Osborne' },
    ],
    comments: [
      {
        userId: 'u-8',
        username: 'Kelley Osborne',
        text: 'The reflections on the cobblestones look straight out of a movie!',
        createdAt: hoursAgo(2),
      },
      {
        userId: 'u-2',
        username: 'Ayush Rana',
        text: 'How long did approval take for your report?',
        createdAt: hoursAgo(1),
      },
    ],
    createdAt: hoursAgo(3),
  },
  {
    _id: 'p-5',
    user: { _id: 'u-8', username: 'Kelley Osborne' },
    text: 'Reminder for anyone new here: uploading clear daylight photos makes your verification tasks get approved 3x faster. Check your lens before snapping!',
    imageUrl: '',
    likes: [
      { userId: 'u-1', username: 'Sravani Kakun' },
      { userId: 'u-6', username: 'Priya Verma' },
      { userId: 'u-7', username: 'Marcus Chen' },
    ],
    comments: [
      {
        userId: 'u-9',
        username: 'Edegbor Lucky',
        text: 'Super helpful tip for beginners, thanks Kelley!',
        createdAt: hoursAgo(3),
      },
    ],
    createdAt: hoursAgo(5),
  },
  {
    _id: 'p-6',
    user: { _id: 'u-9', username: 'Edegbor Lucky' },
    text: 'Good morning TaskPlanet fam! What is one goal you are knocking out before the weekend hits?',
    imageUrl: '',
    likes: [{ userId: 'u-3', username: 'Akiiki Muto' }],
    comments: [],
    createdAt: hoursAgo(7),
  },
  {
    _id: 'p-7',
    user: { _id: 'u-7', username: 'Marcus Chen' },
    text: 'Tested three usability studies today and wrote a detailed breakdown comparing onboarding friction across fintech apps.\n\nThe biggest takeaway: users drop off fastest when asked to fill more than 3 fields before seeing the actual product value. Show the experience first, keep validation inline and friendly, and always explain why an error happened in plain human language.',
    imageUrl: '',
    likes: [
      { userId: 'u-1', username: 'Sravani Kakun' },
      { userId: 'u-2', username: 'Ayush Rana' },
      { userId: 'u-8', username: 'Kelley Osborne' },
      { userId: 'u-4', username: 'alice' },
      { userId: 'u-5', username: 'bob' },
    ],
    comments: [
      {
        userId: 'u-1',
        username: 'Sravani Kakun',
        text: 'Inline errors and show/hide password toggles are essentials.',
        createdAt: hoursAgo(6),
      },
      {
        userId: 'u-2',
        username: 'Ayush Rana',
        text: 'Saving this breakdown for my next redesign!',
        createdAt: hoursAgo(5),
      },
    ],
    createdAt: hoursAgo(9),
  },
  {
    _id: 'p-8',
    user: { _id: 'u-10', username: 'Meera Nair' },
    text: 'Finished my first 10 surveys without a single screen-out today. Taking an extra 5 seconds to read each question carefully honestly pays off.',
    imageUrl: '',
    likes: [
      { userId: 'u-6', username: 'Priya Verma' },
      { userId: 'u-9', username: 'Edegbor Lucky' },
    ],
    comments: [],
    createdAt: hoursAgo(12),
  },
  {
    _id: 'p-9',
    user: { _id: 'u-11', username: 'Daniel Ortiz' },
    text: 'Anyone else switching between dark and light themes depending on the time of day? I keep dark mode on from sunset to sunrise and light mode for outdoor coffee walks.',
    imageUrl: '',
    likes: [
      { userId: 'u-2', username: 'Ayush Rana' },
      { userId: 'u-3', username: 'Akiiki Muto' },
      { userId: 'u-7', username: 'Marcus Chen' },
    ],
    comments: [
      {
        userId: 'u-3',
        username: 'Akiiki Muto',
        text: 'Dark navy theme all day for me!',
        createdAt: hoursAgo(11),
      },
    ],
    createdAt: hoursAgo(16),
  },
  {
    _id: 'p-10',
    user: { _id: 'u-4', username: 'alice' },
    text: 'Happy to see so many helpful posts in the Social tab lately. This community actually shares real tips instead of spam.',
    imageUrl: '',
    likes: [
      { userId: 'u-1', username: 'Sravani Kakun' },
      { userId: 'u-5', username: 'bob' },
    ],
    comments: [
      {
        userId: 'u-5',
        username: 'bob',
        text: '100% agree! Best corner of the app.',
        createdAt: hoursAgo(18),
      },
    ],
    createdAt: hoursAgo(20),
  },
  // Page 2 items (for infinite scroll pagination)
  {
    _id: 'p-11',
    user: { _id: 'u-5', username: 'bob' },
    text: 'Quick poll in the comments: do you prefer short daily micro-tasks (2–3 min) or longer high-reward reviews (20 min)?',
    imageUrl: '',
    likes: [
      { userId: 'u-2', username: 'Ayush Rana' },
      { userId: 'u-6', username: 'Priya Verma' },
      { userId: 'u-9', username: 'Edegbor Lucky' },
    ],
    comments: [
      {
        userId: 'u-6',
        username: 'Priya Verma',
        text: 'Short daily tasks on weekdays, longer reviews on Sunday!',
        createdAt: daysAgo(1),
      },
    ],
    createdAt: daysAgo(1),
  },
  {
    _id: 'p-12',
    user: { _id: 'u-1', username: 'Sravani Kakun' },
    text: 'Shoutout to everyone who welcomed me when I joined last month. Already hit Gold tier and unlocked bonus multipliers!',
    imageUrl: '',
    likes: [
      { userId: 'u-3', username: 'Akiiki Muto' },
      { userId: 'u-8', username: 'Kelley Osborne' },
      { userId: 'u-7', username: 'Marcus Chen' },
      { userId: 'u-4', username: 'alice' },
    ],
    comments: [],
    createdAt: daysAgo(2),
  },
  {
    _id: 'p-13',
    user: { _id: 'u-2', username: 'Ayush Rana' },
    text: 'Pro tip: bookmark reliable platforms from the Spotlight section so you do not miss seasonal high-payout surveys.',
    imageUrl: '',
    likes: [{ userId: 'u-8', username: 'Kelley Osborne' }],
    comments: [],
    createdAt: daysAgo(2),
  },
  {
    _id: 'p-14',
    user: { _id: 'u-3', username: 'Akiiki Muto' },
    text: 'Weekend reset complete: cleared my inbox, organized my task list, and backed up all receipts. Ready for a fresh week.',
    imageUrl: '',
    likes: [
      { userId: 'u-1', username: 'Sravani Kakun' },
      { userId: 'u-5', username: 'bob' },
    ],
    comments: [],
    createdAt: daysAgo(3),
  },
  {
    _id: 'p-15',
    user: { _id: 'u-6', username: 'Priya Verma' },
    text: 'Does anyone recommend a lightweight mobile tripod for recording product review clips cleanly?',
    imageUrl: '',
    likes: [{ userId: 'u-7', username: 'Marcus Chen' }],
    comments: [
      {
        userId: 'u-11',
        username: 'Daniel Ortiz',
        text: 'Any compact aluminum desk tripod with a cold shoe mount works great.',
        createdAt: daysAgo(3),
      },
    ],
    createdAt: daysAgo(3),
  },
  {
    _id: 'p-16',
    user: { _id: 'u-8', username: 'Kelley Osborne' },
    text: 'Just reached Platinum level! Thanks to everyone who liked and commented on my community guides over the last quarter.',
    imageUrl: '',
    likes: [
      { userId: 'u-1', username: 'Sravani Kakun' },
      { userId: 'u-2', username: 'Ayush Rana' },
      { userId: 'u-3', username: 'Akiiki Muto' },
      { userId: 'u-6', username: 'Priya Verma' },
      { userId: 'u-9', username: 'Edegbor Lucky' },
    ],
    comments: [
      {
        userId: 'u-2',
        username: 'Ayush Rana',
        text: 'Well deserved Kelley!',
        createdAt: daysAgo(4),
      },
    ],
    createdAt: daysAgo(4),
  },
  {
    _id: 'p-17',
    user: { _id: 'u-9', username: 'Edegbor Lucky' },
    text: 'Small wins compound. Even 15 focused minutes a day keeps your ranking climbing steadily.',
    imageUrl: '',
    likes: [
      { userId: 'u-4', username: 'alice' },
      { userId: 'u-10', username: 'Meera Nair' },
    ],
    comments: [],
    createdAt: daysAgo(5),
  },
  {
    _id: 'p-18',
    user: { _id: 'u-7', username: 'Marcus Chen' },
    text: 'Welcome aboard to all the new creators joining TaskPlanet Social this week. Introduce yourself in the replies!',
    imageUrl: '',
    likes: [
      { userId: 'u-1', username: 'Sravani Kakun' },
      { userId: 'u-2', username: 'Ayush Rana' },
      { userId: 'u-3', username: 'Akiiki Muto' },
    ],
    comments: [
      {
        userId: 'u-10',
        username: 'Meera Nair',
        text: 'Hi everyone! Excited to share tips and learn from you all.',
        createdAt: daysAgo(5),
      },
    ],
    createdAt: daysAgo(6),
  },
];

const delay = (ms = 280) => new Promise((resolve) => setTimeout(resolve, ms));

function readJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function writeJson(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (err) {
    if (err && err.name === 'QuotaExceededError') {
      throw new Error('Browser storage is full. Try uploading a smaller image or clearing old posts.');
    }
    throw err;
  }
}

function loadUsers() {
  const existing = readJson(USERS_KEY, null);
  if (Array.isArray(existing) && existing.length > 0) return existing;
  writeJson(USERS_KEY, SEED_USERS);
  return [...SEED_USERS];
}

function loadPosts() {
  const existing = readJson(POSTS_KEY, null);
  if (Array.isArray(existing) && existing.length > 0) return existing;
  writeJson(POSTS_KEY, SEED_POSTS);
  return [...SEED_POSTS];
}

function makeFakeJwt(user) {
  const payload = btoa(
    JSON.stringify({ sub: user._id, username: user.username, iat: Date.now() })
  );
  return `mock.${payload}.sig`;
}

function getCurrentUserFromStorage() {
  const token = localStorage.getItem(SESSION_TOKEN_KEY);
  if (!token) return null;
  const user = readJson(SESSION_USER_KEY, null);
  return user && user._id ? user : null;
}

function fileToDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error('Could not read the selected image.'));
    reader.readAsDataURL(file);
  });
}

function makeError(message, status = 400) {
  const error = new Error(message);
  error.response = { status, data: { message } };
  return error;
}

/**
 * Mock API implementation mirroring the real Express + MongoDB endpoints.
 */
export const mockApi = {
  async signup({ username, email, password }) {
    await delay(360);
    const cleanEmail = (email || '').trim().toLowerCase();
    const cleanName = (username || '').trim();
    if (!cleanName || !cleanEmail || !password) {
      throw makeError('All fields are required.', 400);
    }

    const users = loadUsers();
    if (users.some((u) => u.email.toLowerCase() === cleanEmail)) {
      throw makeError('An account with this email already exists.', 409);
    }

    const newUser = {
      _id: `u-${Date.now()}`,
      username: cleanName,
      email: cleanEmail,
      password,
    };
    users.push(newUser);
    writeJson(USERS_KEY, users);

    const safeUser = { _id: newUser._id, username: newUser.username, email: newUser.email };
    return { token: makeFakeJwt(safeUser), user: safeUser };
  },

  async login({ email, password }) {
    await delay(320);
    const cleanEmail = (email || '').trim().toLowerCase();
    const users = loadUsers();
    const matched = users.find((u) => u.email.toLowerCase() === cleanEmail);

    if (!matched || matched.password !== password) {
      throw makeError('Invalid email or password. Try demo@taskplanet.app / password123', 401);
    }

    const safeUser = { _id: matched._id, username: matched.username, email: matched.email };
    return { token: makeFakeJwt(safeUser), user: safeUser };
  },

  async getPosts({ page = 1, limit = 10 } = {}) {
    await delay(page === 1 ? 380 : 420);
    const allPosts = loadPosts().sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
    const safePage = Math.max(1, Number(page) || 1);
    const safeLimit = Math.max(1, Number(limit) || 10);
    const totalPages = Math.max(1, Math.ceil(allPosts.length / safeLimit));
    const start = (safePage - 1) * safeLimit;
    const posts = allPosts.slice(start, start + safeLimit);

    return {
      posts,
      page: safePage,
      totalPages,
      hasMore: safePage < totalPages,
    };
  },

  async createPost(payload) {
    await delay(340);
    const user = getCurrentUserFromStorage();
    if (!user) throw makeError('Please sign in to create a post.', 401);

    let text = '';
    let imageUrl = '';

    if (payload instanceof FormData) {
      text = String(payload.get('text') || '').trim();
      const imageFile = payload.get('image');
      if (imageFile && typeof imageFile === 'object' && 'size' in imageFile && imageFile.size > 0) {
        imageUrl = await fileToDataUrl(imageFile);
      } else if (typeof imageFile === 'string') {
        imageUrl = imageFile;
      }
    } else if (payload && typeof payload === 'object') {
      text = String(payload.text || '').trim();
      if (payload.image instanceof File) {
        imageUrl = await fileToDataUrl(payload.image);
      } else if (typeof payload.image === 'string') {
        imageUrl = payload.image;
      } else if (typeof payload.imageUrl === 'string') {
        imageUrl = payload.imageUrl;
      }
    }

    if (!text && !imageUrl) {
      throw makeError('Add some text or an image before posting.', 400);
    }

    const newPost = {
      _id: `p-${Date.now()}`,
      user: { _id: user._id, username: user.username },
      text,
      imageUrl,
      likes: [],
      comments: [],
      createdAt: new Date().toISOString(),
    };

    const posts = loadPosts();
    posts.unshift(newPost);
    writeJson(POSTS_KEY, posts);
    return newPost;
  },

  async toggleLike(postId) {
    await delay(200);
    const user = getCurrentUserFromStorage();
    if (!user) throw makeError('Please sign in to like posts.', 401);

    const posts = loadPosts();
    const index = posts.findIndex((p) => p._id === postId);
    if (index === -1) throw makeError('Post not found.', 404);

    const post = posts[index];
    const alreadyLiked = post.likes.some((l) => l.userId === user._id);
    const likes = alreadyLiked
      ? post.likes.filter((l) => l.userId !== user._id)
      : [...post.likes, { userId: user._id, username: user.username }];

    const updatedPost = { ...post, likes };
    posts[index] = updatedPost;
    writeJson(POSTS_KEY, posts);
    return updatedPost;
  },

  async addComment(postId, { text }) {
    await delay(240);
    const user = getCurrentUserFromStorage();
    if (!user) throw makeError('Please sign in to comment.', 401);

    const cleanText = String(text || '').trim();
    if (!cleanText) throw makeError('Comment cannot be empty.', 400);

    const posts = loadPosts();
    const index = posts.findIndex((p) => p._id === postId);
    if (index === -1) throw makeError('Post not found.', 404);

    const post = posts[index];
    const newComment = {
      userId: user._id,
      username: user.username,
      text: cleanText,
      createdAt: new Date().toISOString(),
    };

    const updatedPost = {
      ...post,
      comments: [...post.comments, newComment],
    };
    posts[index] = updatedPost;
    writeJson(POSTS_KEY, posts);
    return updatedPost;
  },
};
