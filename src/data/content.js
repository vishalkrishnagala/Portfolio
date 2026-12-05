/* All page content lives here, so updating the portfolio never means touching layout code. */

export const PROFILE = {
  name: 'Vishal Krishna Gala',
  first: 'Vishal',
  rest: 'Krishna Gala',
  study: 'B.Tech CSE · IARE, Hyderabad · 2024–2028',
  line: 'I build with machine learning and I’m learning to secure what I build.',
  roles: ['Machine learning builder', 'Ethical hacking learner', 'Full-stack developer', 'Problem solver']
};

export const GH = 'https://github.com/vishalkrishnagala/';

/* area: ml | sec | data | core   ·   images live in /public/certificates/<id>-640.webp and -1600.webp */
export const CERTS = [
  { id: 'nptel-ethical-hacking', title: 'Ethical Hacking', issuer: 'NPTEL', when: 'Jul–Oct 2026', area: 'sec', note: '12-week course' },
  { id: 'nptel-ml', title: 'Introduction to Machine Learning', issuer: 'NPTEL', when: 'Jul–Sep 2026', area: 'ml', note: '8-week course' },
  { id: 'nptel-os', title: 'Introduction to Operating Systems', issuer: 'NPTEL', when: 'Jul–Sep 2026', area: 'core', note: '8-week course' },
  { id: 'microsoft-data-insights', title: 'Explore the analytics process that turns data into insights', issuer: 'Microsoft Learn', when: 'Aug 2026', area: 'data' },
  { id: 'microsoft-powerbi-copilot', title: 'Get started with Copilot in Power BI', issuer: 'Microsoft Learn', when: 'Aug 2026', area: 'data' },
  { id: 'kaggle-ml', title: 'Intro to Machine Learning', issuer: 'Kaggle', when: 'Aug 2026', area: 'ml' },
  { id: 'microsoft-powerbi', title: 'Get started building with Power BI', issuer: 'Microsoft Learn', when: 'Aug 2026', area: 'data' },
  { id: 'cisco-packet-tracer', title: 'Getting Started with Cisco Packet Tracer', issuer: 'Cisco Networking Academy', when: 'Mar 2026', area: 'sec' },
  { id: 'cisco-cybersecurity', title: 'Introduction to Cybersecurity', issuer: 'Cisco Networking Academy', when: 'Jan 2026', area: 'sec' },
  { id: 'oracle-oci-ai', title: 'OCI 2025 Certified AI Foundations Associate', issuer: 'Oracle', when: 'Oct 2025', area: 'ml' },
  { id: 'nptel-python', title: 'The Joy of Computing using Python', issuer: 'NPTEL', when: 'Jul–Oct 2025', area: 'core', note: '12-week course' },
  { id: 'hackerrank-javascript', title: 'JavaScript (Basic)', issuer: 'HackerRank', when: 'Sep 2025', area: 'core' },
  { id: 'hackerrank-css', title: 'CSS (Basic)', issuer: 'HackerRank', when: 'Sep 2025', area: 'core' },
  { id: 'hackerrank-csharp', title: 'C# (Basic)', issuer: 'HackerRank', when: 'Aug 2025', area: 'core' },
  { id: 'hackerrank-problem-solving', title: 'Problem Solving (Basic)', issuer: 'HackerRank', when: 'Jul 2025', area: 'core' },
  { id: 'hackerrank-sql', title: 'SQL (Basic)', issuer: 'HackerRank', when: 'Jul 2025', area: 'data' },
  { id: 'hackerrank-python', title: 'Python (Basic)', issuer: 'HackerRank', when: 'Jul 2025', area: 'core' },
  { id: 'hackerrank-java', title: 'Java (Basic)', issuer: 'HackerRank', when: 'Jun 2025', area: 'core' },
  { id: 'infosys-dsa', title: 'Data Structures and Algorithms using Java', issuer: 'Infosys Springboard', when: 'May 2025', area: 'core' },
  { id: 'nptel-java', title: 'Programming in Java', issuer: 'NPTEL', when: 'Jan–Apr 2025', area: 'core', note: '12-week course' }
];

export const AREAS = [
  { id: 'all', label: 'All' },
  { id: 'ml', label: 'ML & AI' },
  { id: 'sec', label: 'Security' },
  { id: 'data', label: 'Data' },
  { id: 'core', label: 'Programming' }
];

/* Projects, written as short case studies in the order interviewers read them:
   overview → problem → what I built → features → stack (and why) → how it works → decisions → next steps.
   Screenshots: /public/projects/<slug>-<n>-800.webp and -1440.webp (real captures of each app). */
export const PROJECTS = [
  {
    slug: 'complexity', name: 'Code Complexity Analyzer', repo: 'CodeComplexityAnalyzer', tag: 'AI', cat: 'ai', year: '2026', team: 'Built with a teammate (Uday)',
    oneLiner: 'Paste any code and get its language, time and space complexity, a plain-English explanation and optimisation tips. Available as a web app and a Chrome extension.',
    shots: [
      { caption: 'Web app: code editor' },
      { caption: 'Results panel: complexity, explanation and tips (sample response)' },
      { caption: 'Chrome extension popup with its complexity curve', portrait: true }
    ],
    problem: 'Students learning data structures often can’t tell the time and space complexity of a piece of code, or explain what unfamiliar code does. Working it out by hand is slow, and you get no feedback on whether your answer is right.',
    built: 'A Node.js and Express backend that sends code to Llama 3.3 70B through Groq and returns a structured analysis. On top of it sit two front-ends: a web page, and a Chrome extension (Manifest V3) that plots the complexity curve.',
    features: ['Detects the programming language', 'Time and space complexity, each with a one-line reason', 'Beginner-friendly, step-by-step explanation of the code', 'Optimisation tips', 'Complexity curve drawn in the extension popup', 'Ctrl + Enter shortcut, loading and error states'],
    stack: [
      ['Node.js + Express', 'small API server, so the API key stays on the server'],
      ['Groq + Llama 3.3 70B', 'fast inference on a strong open model, called through the OpenAI-compatible SDK'],
      ['Chrome Extension (MV3)', 'analyse code without leaving the page you’re on'],
      ['Canvas API', 'draws the complexity curve in the popup without a chart library'],
      ['Bootstrap 5', 'quick, responsive layout for the web app']
    ],
    how: [
      'The user pastes code in the web app or the extension popup.',
      'The front-end POSTs it to /analyze on the Express server.',
      'The server rejects empty input with a 400, then calls Llama 3.3 70B with a system prompt that demands one strict JSON object (language, complexities, explanations, tips) at temperature 0.2.',
      'It strips any stray markdown fences and parses the JSON. If parsing fails, it returns the raw text instead of crashing.',
      'The UI renders badges, explanations and tips; the extension also plots the time and space curves.'
    ],
    decisions: [
      'The Groq API key lives in a server-side .env file and is never shipped to the browser or the extension.',
      'Prompting for a fixed JSON schema at low temperature gives consistent, machine-readable answers that the UI can render field by field.',
      'Defensive parsing (fence stripping plus a raw-text fallback) keeps the app working when the model adds extra formatting.',
      'The extension’s content security policy only allows requests to the local API server.'
    ],
    next: ['Deploy the API so the extension works without a local server', 'Add rate limiting and caching for repeated snippets', 'Cross-check the model’s answer with simple static analysis (loop nesting depth) to flag doubtful results']
  },
  {
    slug: 'paylum', name: 'Paylum Bank', repo: 'OnlineBankingWebsite', tag: 'Security', cat: 'sec', year: '2026',
    oneLiner: 'A multi-page online banking website on Supabase, with CAPTCHA, hashed passwords and email OTP at login, transfers, payments, loans and a parent-controlled Kiddy Bank.',
    shots: [
      { n: 4, caption: 'EMI calculator: ₹5,00,000 at 9% for 5 years' },
      { n: 5, caption: 'Kiddy Bank: a parent creates a child wallet with a monthly limit' },
      { n: 6, caption: 'Internal transfer between your own accounts' },
      { n: 2, caption: 'Login with CAPTCHA (followed by an email OTP)' }
    ],
    problem: 'I wanted to understand how a banking app actually works: how accounts and money movement are modelled, and how login is protected beyond a username and password.',
    built: 'A full banking front-end backed by a Supabase (PostgreSQL) database: sign-up and multi-step login, account overview, statements, internal and external transfers, international remittance, utility and mobile payments, loan and credit-card applications, an EMI calculator, and Kiddy Bank wallets for children.',
    features: ['Login protected by CAPTCHA, a SHA-256 password hash and a 6-digit email OTP', 'OTP-verified sign-up and password reset', 'Internal transfers, external transfers and international remittance', 'Utility bills, mobile recharge, loan and credit-card payments', 'Kiddy Bank: child wallets with parent-set monthly limits and a parent monitor', 'Statements, transaction history, alerts and an EMI calculator'],
    stack: [
      ['Supabase (PostgreSQL)', 'hosted database with a JavaScript client, so there’s no separate backend to run'],
      ['EmailJS', 'sends OTP emails straight from the browser'],
      ['Web Crypto API', 'SHA-256 hashing of passwords before they are compared'],
      ['HTML, CSS, JavaScript, Bootstrap 5', 'responsive multi-page interface']
    ],
    how: [
      'Sign-up validates the form and CAPTCHA, verifies the email with an OTP, and creates the user and account rows.',
      'Login checks the CAPTCHA, hashes the password with SHA-256, and compares it with the stored hash.',
      'A 6-digit OTP is emailed through EmailJS and must be entered before the dashboard opens.',
      'A transfer loads the user’s accounts, blocks same-account transfers and insufficient balance, updates both balances and records the transaction.',
      'Data lives in tables such as users, accounts, transactions, internal_transfers, remittances, utility_payments, kiddy_wallets and kiddy_transactions.'
    ],
    decisions: [
      'Passwords are never stored in plain text, only as SHA-256 hashes.',
      'Three login checks (CAPTCHA, password, email OTP) make automated and stolen-password logins harder.',
      'Supabase and EmailJS keys are read from environment configuration rather than hard-coded in the pages.',
      'Account numbers are masked in the UI (****1234).'
    ],
    next: ['Move authentication to Supabase Auth or a server, and hash with a salted algorithm such as bcrypt or Argon2 instead of unsalted client-side SHA-256', 'Do each transfer inside one database transaction (a Postgres function), so both balances change together or not at all', 'Turn on Row Level Security so each user can only read their own rows', 'Replace the localStorage login flag with proper session tokens']
  },
  {
    slug: 'bizanalytics', name: 'BizAnalytics', repo: 'SalesAnalyticsUsingFlask', tag: 'ML', cat: 'ai', year: '2026',
    oneLiner: 'A sales dashboard that turns a CSV of orders into KPIs and charts, and forecasts sales for a chosen month with a linear-regression model.',
    shots: [
      { n: 2, caption: 'Dashboard: KPI cards, monthly sales trend and category split' },
      { n: 3, caption: 'Forecast for month 4, predicted by the regression model' }
    ],
    problem: 'Small businesses often keep sales in spreadsheets. That makes it hard to see totals, spot the best-selling product, or estimate the next month.',
    built: 'A Flask web app that loads the sales data with pandas, computes the key numbers, renders them with Chart.js, and serves a scikit-learn forecast through a simple form.',
    features: ['KPI cards: total sales, total profit, orders and top product', 'Monthly sales trend line and category distribution doughnut', 'Full sales records table', 'Sales forecast for any month number'],
    stack: [
      ['Python + Flask', 'lightweight server with Jinja templates for server-side rendering'],
      ['pandas', 'loads the CSV and computes totals and group-bys'],
      ['scikit-learn', 'LinearRegression for the forecast'],
      ['Chart.js + Bootstrap 5', 'interactive charts and a responsive layout']
    ],
    how: [
      'At startup pandas loads dataset/sales.csv (product, category, region, month, sales, profit, quantity).',
      '/dashboard sums sales, profit and quantity, and finds the top product with a group-by on product.',
      'The Jinja template renders the KPI cards and table; Chart.js draws the trend and category charts.',
      'The model maps month names to numbers and fits a LinearRegression of sales on month.',
      'Submitting a month number POSTs to /predict, which re-renders the dashboard with the forecast.'
    ],
    decisions: [
      'The model is trained once when the app starts, not on every request.',
      'Server-side rendering keeps the app to one Python process with no separate front-end build.',
      'Model code lives in its own module (model/forecast.py), separate from the routes.'
    ],
    next: ['The sample data covers only three months, so the forecast demonstrates the pipeline rather than giving a reliable prediction. The next step is aggregating sales per month and training on a longer history', 'Add features such as category and region, and measure accuracy on a held-out test set (MAE)', 'Let users upload their own CSV']
  },
  {
    slug: 'grades', name: 'Student Grade Analytics', repo: 'StudentGradeAnalyticsUsingFlask', tag: 'ML', cat: 'ai', year: '2026',
    oneLiner: 'A class-performance dashboard that predicts a student’s marks from study hours and attendance with a two-feature regression model.',
    shots: [
      { n: 2, caption: 'Dashboard: class statistics, subject performance and attendance' },
      { n: 3, caption: '6 study hours and 85% attendance → predicted 83.49 marks' }
    ],
    problem: 'Teachers want a quick view of how a class is doing, and an early signal of which students may be heading for low marks while there is still time to help.',
    built: 'A Flask app over a dataset of 30 students that shows class statistics and charts, and predicts marks from study hours and attendance with scikit-learn.',
    features: ['Class statistics: number of students, average marks, top score and average attendance', 'Subject performance bar chart and attendance distribution chart', 'Marks prediction from study hours and attendance'],
    stack: [
      ['Python + Flask', 'routes and Jinja templates'],
      ['pandas', 'loads the student dataset and computes the averages'],
      ['scikit-learn', 'LinearRegression with two input features'],
      ['Chart.js + Bootstrap 5', 'charts and a responsive layout']
    ],
    how: [
      'pandas loads dataset/students.csv (attendance, study hours, marks, department, semester).',
      '/dashboard computes the class averages, top score and attendance figures.',
      'A LinearRegression model is fitted on [StudyHours, Attendance] → Marks when the app starts.',
      'The prediction form POSTs to /predict, and the predicted marks appear on the dashboard.'
    ],
    decisions: [
      'Two features keep the model easy to explain to non-technical users: more study and better attendance mean higher predicted marks.',
      'The model is kept in a separate module (model/predictions.py) so it can be swapped without touching the routes.'
    ],
    next: ['Validate the form inputs (a non-numeric value currently causes a server error)', 'Report model accuracy (R², MAE) on a held-out split', 'Add per-student pages and flag students predicted below a pass mark']
  },
  {
    slug: 'talenthub', name: 'TalentHub', repo: 'TalentHubAndroidApp', tag: 'Mobile', cat: 'apps', year: '2026',
    oneLiner: 'A Flutter recruitment-management app with modules for job seekers, skills, requisitions, employers, interviews, experience and feedback, built with Material 3.',
    shots: [
      { caption: 'Home dashboard: every recruitment module one tap away' },
      { caption: 'Job seeker form: each field is validated before it is saved' },
      { caption: 'Welcome screen with login and sign-up' },
      { caption: 'Login screen' }
    ],
    problem: 'Recruiting involves many related records (candidates, their skills and experience, open roles, employers, interviews and feedback), and they are hard to manage in separate spreadsheets.',
    built: 'A cross-platform Flutter app with a splash screen, login and sign-up, a home dashboard, and eight form-based modules, plus a query screen to look up entered information.',
    features: ['Login and sign-up screens with validation', 'Home dashboard linking to every module', 'Job seekers, skills, recruitment requisitions and employers', 'Interviews, interview types, work experience and employee feedback', 'Validated forms on every module', 'Query screen to view stored information', 'Native splash screen'],
    stack: [
      ['Flutter + Dart', 'one codebase for Android, iOS, web and desktop'],
      ['Material 3', 'modern, consistent components and theming'],
      ['flutter_native_splash', 'native launch screen while the app starts']
    ],
    how: [
      'The app opens on a native splash screen, then the welcome and login screens.',
      'After signing in, the home dashboard lists each recruitment module.',
      'Each module is its own screen with a validated form (TextFormField validators) for that record type.',
      'Navigation between screens uses Flutter’s Navigator stack.'
    ],
    decisions: [
      'Every module follows the same form pattern, so adding a new record type is mostly copy-and-adapt.',
      'Shared button widgets (primary and secondary) keep the look consistent across screens.',
      'Flutter keeps the door open to shipping the same app on iOS and the web later.'
    ],
    next: ['Persist the data in a real database (SQLite on-device, or Supabase/Firebase), since records currently live only in the running app', 'Add real authentication instead of a local login screen', 'Split home.dart (about 1,950 lines) into one file per module']
  },
  {
    slug: 'gradebook', name: 'Student Grade Management', repo: 'StudentGradeCalculatorUsingJavaFX', tag: 'Desktop', cat: 'apps', year: '2026',
    oneLiner: 'A JavaFX desktop app that records students and marks, assigns grades and ranks, and computes class statistics including the median.',
    shots: [
      { n: 2, caption: 'Class of 8 (sample data): ranks, grades, pass/fail and statistics' },
      { n: 3, caption: 'Search: the student is highlighted and their details shown' }
    ],
    code: [
      { caption: 'Ranking: sort by marks, highest first (FXMLController.java)', text: `private void refreshRanks() {
    Collections.sort(
        students,
        Comparator.comparingInt(Student::getMarks).reversed()
    );
    int rank = 1;
    for (Student student : students) {
        student.setRank(rank);
        rank++;
    }
    tableView.refresh();
}` },
      { caption: 'Median: average of the two middle marks for an even class size', text: `Collections.sort(marksList);
double average = total / students.size();
double median;
int size = marksList.size();
if (size % 2 == 0) {
    median = (marksList.get(size / 2 - 1)
            + marksList.get(size / 2)) / 2.0;
} else {
    median = marksList.get(size / 2);
}` }
    ],
    problem: 'Teachers often calculate class averages, grades and ranks by hand or in loose spreadsheets, which is slow and error-prone.',
    built: 'A JavaFX desktop application using the MVC pattern with an FXML layout and a CSS theme. A table lists students, and side panels handle setup, entry, search and statistics.',
    features: ['Set a maximum class size, then add and remove students', 'Duplicate names and invalid marks (outside 0–100) are rejected with clear error dialogs', 'Automatic letter grades (bands at 90, 80, 70, 60 and 50) and ranks', 'Average, median, highest and lowest marks, plus pass/fail counts (pass mark 50)', 'Search by name, with top and lowest performers highlighted', 'Confirmation before removing a student, and a full reset'],
    stack: [
      ['Java', 'core language and object-oriented model (Student class)'],
      ['JavaFX + FXML', 'desktop UI, with the layout kept in FXML separate from the logic'],
      ['CSS', 'styles the JavaFX controls'],
      ['MVC', 'the view (FXML), controller and model are cleanly separated']
    ],
    how: [
      'FXML defines the layout: header, configuration panel, data-entry form, table and statistics area.',
      'FXMLController handles the button events and keeps an ObservableList of students bound to the TableView.',
      'Adding a student validates the name and marks, rejects duplicates, then recomputes ranks by sorting on marks.',
      'Statistics walk the list once for the total, highest, lowest and pass/fail counts, then sort a copy of the marks for the median.'
    ],
    decisions: [
      'An ObservableList bound to the TableView means the table updates automatically when the data changes.',
      'Grade logic lives in the Student model, not the controller, so it can be reused and tested on its own.',
      'All input is validated before it touches the data, with friendly Alert dialogs instead of crashes.'
    ],
    next: ['Save and load the class to a file or database', 'Export the results to CSV or PDF', 'Add unit tests for grading and statistics']
  }
];


export const CONTACT = [
  { icon: 'mail', label: 'Email', value: 'vishalkrishna.gala@gmail.com', href: 'mailto:vishalkrishna.gala@gmail.com', copy: true },
  { icon: 'phone', label: 'Phone', value: '+91 90212 88696', href: 'tel:+919021288696', copy: true },
  { icon: 'in', label: 'LinkedIn', value: 'vishal-krishna-gala', href: 'https://www.linkedin.com/in/vishal-krishna-gala-85152a340/' },
  { icon: 'gh', label: 'GitHub', value: 'vishalkrishnagala', href: 'https://github.com/vishalkrishnagala' },
  { icon: 'code', label: 'LeetCode', value: 'vishalkrishnagala', href: 'https://leetcode.com/u/vishalkrishnagala/' },
  { icon: 'pin', label: 'Location', value: 'Hyderabad, Telangana, India' }
];

export const TECH = [
  ['Python', 'Machine Learning', 'scikit-learn', 'Flask', 'Java', 'Llama 3.3', 'Ethical Hacking', 'Power BI'],
  ['JavaScript', 'Supabase', 'Flutter', 'JavaFX', 'SQL', 'Burp Suite', 'pandas', 'Groq API']
];

export const ACHIEVEMENTS = [
  ['shock', '💥', 'Shockwave', 'Clicked the particles'],
  ['gravity', '🌀', 'Gravity well', 'Held the mouse to pull particles in'],
  ['petal5', '🌸', 'Petal catcher', 'Caught 5 sakura petals'],
  ['petal20', '🏵️', 'Sakura master', 'Caught 20 sakura petals'],
  ['curious', '🔍', 'Curious mind', 'Opened a project’s details'],
  ['collector', '📜', 'Collector', 'Viewed 5 different certificates'],
  ['explorer', '🧭', 'Explorer', 'Scrolled all the way to the end'],
  ['hello', '👋', 'Say hello', 'Copied my email or phone'],
  ['hacker', '💻', 'Hacker', 'Ran sudo in the terminal'],
  ['konami', '🌈', 'Secret code', 'Found the hidden code']
];

export const certImg = (id, w) => `/certificates/${id}-${w}.webp`;
export const shotImg = (slug, n, w) => `/projects/${slug}-${n}-${w}.webp`;
