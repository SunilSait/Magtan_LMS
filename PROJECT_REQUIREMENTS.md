# MAGTAN Learning — LMS project requirements

Act as a senior full-stack software engineer, UI/UX designer, software architect and database engineer.

Build a professional, production-ready Learning Management System (LMS) website called MAGTAN Learning.

The platform is for an Indian education company that publishes and sells its own courses directly to students.

The website should provide a premium learning experience inspired by the usability of Coursera, Udemy and LinkedIn Learning, with an original MAGTAN brand identity.

Build the complete functional website, including frontend, backend integration, database, authentication, dashboards, payment integration and deployment configuration.

Do not stop after creating a landing page or UI prototype.

## 1. TECHNOLOGY STACK

Use the following technology stack:

### Frontend

- React
- TypeScript with strict mode
- Vite
- Tailwind CSS
- shadcn/ui
- Lucide React
- React Router
- TanStack Query
- Zustand where required
- React Hook Form
- Zod validation
- Recharts
- Motion for subtle animations

### Backend

- Supabase
- PostgreSQL
- Supabase Authentication
- Supabase Storage
- Supabase Edge Functions
- Supabase Row Level Security

### External integrations

- Razorpay for Indian payments
- Bunny Stream for video hosting
- Zoom for live classes
- Gemini API for AI learning assistance
- Resend for transactional emails
- PDF generation and QR code verification

### Hosting

- Existing Hostinger Business Web Hosting
- Supabase Mumbai region where available
- Static production build compatible with Hostinger

Use current stable, mutually compatible dependencies.
Verify compatibility before installation.

Do not use Next.js, PHP, Laravel or Firebase.
Do not introduce unnecessary paid services.
This project is exclusively a website.

## 2. BUSINESS REQUIREMENTS

- Company name: MAGTAN
- Product name: MAGTAN Learning
- Country: India
- Currency: INR (₹)
- Timezone: Asia/Kolkata
- Language: English

Only authorised MAGTAN staff can create and publish courses.

Students can purchase:

- Individual courses
- Course bundles containing 3–5 courses
- Monthly All-Access Pass
- Yearly All-Access Pass

Module 1 of every eligible course should be available for free after successful registration.

The remaining modules require valid purchase or subscription access.

Support recorded courses, live classes and hybrid courses.

## 3. PROFESSIONAL UI/UX DESIGN

Create a premium, modern educational SaaS website.

### Design requirements

- Clean and professional corporate appearance
- White and soft off-white backgrounds
- Deep emerald green primary brand colour
- Dark navy headings
- Subtle green highlights
- Consistent spacing and alignment
- High-quality educational photography
- Professional course thumbnails
- Modern typography
- Clear visual hierarchy
- Minimal and purposeful animations
- Consistent reusable components
- Accessible colour contrast
- Responsive layouts for all browser screen sizes

### Suggested colour palette

- Primary: #087F5B
- Primary dark: #065F46
- Heading: #0F172A
- Background: #F8FAFC
- White: #FFFFFF
- Border: #E2E8F0
- Secondary text: #64748B

### Typography

- Plus Jakarta Sans for headings
- Inter for body content
- Use locally hosted fonts where practical

### Avoid

- Excessive gradients
- Glassmorphism everywhere
- Oversized headings
- Unnecessary cards
- Excessive rounded corners
- Excessive shadows
- Emoji-based navigation
- Generic AI-generated layouts
- Unnecessary empty spacing
- Fake testimonials and statistics
- Lorem ipsum content

Create a consistent design system using CSS variables.

## 4. USER ROLES AND PERMISSIONS

Implement four access categories.

### ROLE 1: VISITOR / FREE LEARNER

- Browse published courses
- Search and filter courses
- View course details
- View pricing and bundles
- Register and log in
- Access free Module 1 after registration
- Maintain a wishlist
- Verify certificates
- Contact support

### ROLE 2: PAID STUDENT

- Personal dashboard
- Purchased courses
- Video lessons
- Learning progress
- Resume lessons
- Quizzes and assessments
- Project submissions
- Assignment feedback
- Live classes
- Recorded replays
- Discussion forum
- AI learning assistant
- Certificates
- Payment history
- Subscription management
- Profile settings

### ROLE 3: TEACHER / ASSISTANT

- Teacher dashboard
- Create course drafts
- Manage assigned courses
- Create modules and lessons
- Add video lessons
- Upload learning resources
- Create quizzes
- Create assignments
- Grade student submissions
- Provide feedback
- Schedule live classes
- Monitor student progress
- Moderate discussions
- Manage course announcements
- View assigned course analytics

Teachers cannot independently change platform permissions, manage company revenue or publish courses without approval.

### ROLE 4: OWNER / ADMIN

- Complete administrative dashboard
- User management
- Teacher management
- Course management
- Course approval and publishing
- Category management
- Course pricing
- Bundle management
- Subscription management
- Coupon management
- Payment management
- Refund management
- Certificate management
- Live class management
- AI usage management
- Revenue analytics
- Student analytics
- Website content management
- Support tickets
- Audit logs
- Platform settings

Use secure backend permission enforcement.
Never rely only on frontend role checks.

## 5. PUBLIC WEBSITE PAGES

Build the following pages:

1. Home
2. All Courses
3. Course Details
4. Categories
5. Course Bundles
6. Subscription Plans
7. Live Classes
8. About Us
9. Contact Us
10. FAQ
11. Certificate Verification
12. Login
13. Registration
14. Forgot Password
15. Reset Password
16. Wishlist
17. Cart
18. Checkout
19. Payment Success
20. Payment Pending
21. Payment Failed
22. Privacy Policy
23. Terms and Conditions
24. Refund Policy
25. Help Centre
26. 404 Page

All navigation links and buttons must work.

## 6. HOMEPAGE DESIGN

Create a professional homepage containing:

### HEADER

- MAGTAN logo
- Explore Courses dropdown
- Search bar
- Categories
- Live Classes
- Pricing
- Login
- Get Started button
- Cart icon

### HERO SECTION

- Strong educational headline
- Short value proposition
- Explore Courses button
- Start Learning Free button
- Professional learning-related visual
- Clean responsive composition

### HOMEPAGE SECTIONS

- Popular categories
- Featured courses
- Trending courses based on actual data
- Recently added courses
- Free preview courses
- Upcoming live classes
- Course bundles
- Why choose MAGTAN
- How learning works
- Learning benefits
- Certificate preview
- Subscription pricing
- Frequently asked questions
- Final call to action
- Professional footer

Only display verified statistics and testimonials.
Hide these sections when genuine content is unavailable.

## 7. COURSE CATALOGUE

Create a professional course discovery system.

### Features

- Keyword search
- Category filter
- Price filter
- Difficulty filter
- Duration filter
- Language filter
- Rating filter
- Recorded/live/hybrid filter
- Sorting
- Pagination
- Wishlist
- Grid and list views

Each course card should contain:

- Course thumbnail
- Course title
- Instructor
- Category
- Difficulty
- Total duration
- Number of lessons
- Verified rating when available
- Original price
- Discounted price when applicable
- Wishlist button
- View Course button

Use Indian currency formatting.

## 8. COURSE DETAILS PAGE

Include:

- Course title and description
- Video preview
- Learning objectives
- Course requirements
- Skills gained
- Target audience
- Instructor information
- Expandable curriculum
- Module-wise lessons
- Free preview indicators
- Locked lesson indicators
- Course duration
- Assignments and quizzes
- Certificate eligibility
- Student reviews
- Related courses
- FAQs

Create a sticky purchase panel on desktop.

Include:

- Buy Now
- Add to Cart
- Start Free Module
- Apply Coupon
- All-Access subscription option

## 9. STUDENT DASHBOARD

Create a modern dashboard with a collapsible sidebar.

### Sidebar

- Dashboard
- My Learning
- Explore Courses
- Live Classes
- Assignments
- Quizzes
- Discussion Forum
- AI Tutor
- Certificates
- Wishlist
- Payments
- Subscription
- Notifications
- Support
- Settings
- Logout

### Dashboard widgets

- Welcome message
- Continue Learning
- Enrolled courses
- Completed courses
- Learning hours
- Upcoming live classes
- Pending assignments
- Recent activity
- Learning progress chart
- Recommended courses
- Announcements

Use actual database-driven information.

## 10. VIDEO LEARNING EXPERIENCE

Create a distraction-free learning interface.

### Layout

- Large video player
- Collapsible curriculum sidebar
- Module progress
- Lesson navigation
- Previous and Next buttons

### Features

- Play and pause
- Volume control
- Fullscreen
- Video quality selection where supported
- Playback speed
- Closed captions
- Resume from last position
- Automatic progress saving
- Mark lesson complete
- Lesson resources
- Personal notes
- Timestamp bookmarks
- Discussion section
- AI assistance

Integrate Bunny Stream using secure, time-limited playback access issued by a server-side function.

Do not expose private video credentials or permanent unrestricted download URLs.

Persist progress across sessions and devices.

## 11. QUIZZES AND ASSIGNMENTS

### Quiz features

- Multiple-choice questions
- Multiple-select questions
- True or false
- Short answers
- Timed assessments
- Attempt limits
- Configurable passing marks
- Automatic grading
- Result history

### Assignment features

- Project description
- Submission deadline
- File upload
- URL submission
- Teacher evaluation
- Marks and feedback
- Resubmission
- Optional peer review

Keep correct answers protected until release is permitted.
Perform authoritative grading on the backend.

## 12. PAYMENT AND SUBSCRIPTION SYSTEM

Integrate Razorpay for:

- UPI
- Debit cards
- Credit cards
- Net banking
- Individual course purchases
- Bundles
- Monthly subscriptions
- Yearly subscriptions

### Payment workflow

1. Student selects a product.
2. Backend retrieves the actual price.
3. Backend validates coupons.
4. Backend creates the Razorpay order.
5. Student completes payment.
6. Backend verifies the payment signature.
7. Backend confirms the payment status.
8. Webhooks reconcile payment events.
9. Valid payment grants course access.
10. Generate receipt and send confirmation.

Prevent:

- Client-side price manipulation
- Duplicate payments granting duplicate access
- Unverified payment success
- Unauthorised course enrolment
- Duplicate webhook processing

Implement idempotent payment handling.

Support refunds, cancellations, failed payments, subscription expiry and renewal handling.

Use Razorpay test mode during development.

## 13. AI LEARNING ASSISTANT

Integrate Gemini API through Supabase Edge Functions.

The AI assistant should:

- Answer questions using approved course materials
- Explain difficult topics
- Summarise lessons
- Generate practice questions
- Provide relevant examples
- Reference source lessons
- Maintain authorised conversation history

During graded assessments:

- Provide hints only
- Do not reveal correct answers
- Do not provide complete assessment solutions

Implement:

- Course-specific retrieval using PostgreSQL and pgvector
- Permissions applied before retrieving course materials
- Configurable daily usage limits
- Example limits of 25 or 100 questions
- Token usage tracking
- Admin usage reports
- Rate limiting
- Protection against cross-course data leakage

Never expose Gemini API credentials in the frontend.

## 14. LIVE CLASSES

Integrate Zoom through secure backend functions.

### Features

- Scheduled batches
- Class calendar
- Upcoming sessions
- Enrolment-based access
- Join class button
- Email reminders
- Attendance records
- Class recordings
- Replay library
- Teacher session management
- Rescheduling and cancellation

Display all class schedules in Indian Standard Time.

Support transferring approved recordings to Bunny Stream.

## 15. CERTIFICATE SYSTEM

Create a professional certificate generation system.

Include:

- MAGTAN branding
- Student name
- Course title
- Completion date
- Unique certificate ID
- Authorised signature
- QR code
- Verification URL
- Downloadable PDF
- LinkedIn sharing option

Students must meet configured completion requirements.

Create a public certificate verification page.

Support:

- Valid certificates
- Invalid certificates
- Revoked certificates

Do not expose unnecessary student personal information through public verification.

## 16. ADMIN DASHBOARD

Create an enterprise-style admin dashboard.

### Dashboard analytics

- Total revenue
- Monthly revenue
- Total students
- Active students
- Total courses
- Course completion rate
- Active subscriptions
- Recent transactions
- Course performance
- Live class attendance
- AI usage
- Storage usage

Include:

- Interactive charts
- Date filtering
- Searchable data tables
- Pagination
- CSV exports
- Bulk actions
- Confirmation dialogs
- Audit history

Create a functional course builder with:

- Course creation
- Module creation
- Lesson creation
- Drag-and-drop ordering
- Thumbnail management
- Pricing configuration
- Course preview
- Draft and published status
- Approval workflow

## 17. DATABASE STRUCTURE

Design a normalised Supabase PostgreSQL database.

Include appropriate tables for:

- profiles
- user_roles
- permissions
- categories
- courses
- course_instructors
- modules
- lessons
- lesson_resources
- enrolments
- lesson_progress
- wishlists
- carts
- cart_items
- bundles
- bundle_courses
- subscription_plans
- subscriptions
- orders
- order_items
- payments
- refunds
- coupons
- coupon_redemptions
- quizzes
- questions
- question_options
- quiz_attempts
- quiz_answers
- assignments
- submissions
- grades
- live_classes
- class_attendance
- discussions
- discussion_replies
- reviews
- certificates
- notifications
- student_notes
- bookmarks
- ai_conversations
- ai_messages
- ai_usage
- support_tickets
- audit_logs
- platform_settings

Add additional tables where necessary.

Implement:

- Primary keys
- Foreign keys
- Appropriate indexes
- Unique constraints
- Data validation
- Created and updated timestamps
- Row-Level Security policies
- Database migrations
- Storage bucket policies
- Transaction-safe payment handling

Provide executable SQL migrations and seed scripts.

## 18. SECURITY REQUIREMENTS

Security is a top priority because this website handles real student information and payments.

Implement:

- Supabase Auth
- Email verification
- Password reset
- Role-based permissions
- Multi-factor authentication for privileged accounts
- Row-Level Security on exposed database tables
- Server-side authorisation
- Secure file uploads
- Private storage buckets
- Input validation
- XSS prevention
- API rate limiting
- Secure session handling
- Security headers
- Audit logging
- Dependency vulnerability checks
- Secure error handling

Never expose:

- Supabase service-role keys
- Razorpay secret keys
- Gemini API keys
- Bunny Stream secret keys
- Zoom client secrets
- Database passwords

Only browser-safe configuration may be included in VITE-prefixed environment variables.

Store privileged credentials exclusively in backend secrets.

Create .env.example with placeholders.

Never commit real credentials or production student data.

## 19. SEO AND PERFORMANCE

Implement:

- Search-engine-friendly URLs
- Dynamic page titles
- Meta descriptions
- Open Graph tags
- Course structured data where applicable
- Sitemap.xml
- Robots.txt
- Canonical URLs
- Pre-rendered public course pages
- Lazy loading
- Route-based code splitting
- Optimised WebP images
- Skeleton loading states
- Image compression
- Accessible semantic HTML

Target:

- Good Core Web Vitals
- WCAG 2.2 AA accessibility
- Fast initial page loading

Measure performance before claiming targets are met.

## 20. PROJECT STRUCTURE

Organise the project professionally.

~~~text
src/
  assets/
  components/
    ui/
    common/
    course/
    dashboard/
    layout/
  pages/
    public/
    student/
    teacher/
    admin/
  features/
  hooks/
  services/
  lib/
  types/
  schemas/
  utils/
  store/
  routes/
  styles/

supabase/
  migrations/
  functions/
  seed.sql

public/
tests/
docs/
~~~

Create reusable components and avoid unnecessary duplication.

## 21. DEVELOPMENT AND TESTING

Use realistic fictional educational content for development.

Create at least eight sample courses:

- Full Stack Web Development
- Python Programming
- Data Analytics
- Artificial Intelligence
- Digital Marketing
- UI/UX Design
- Cybersecurity Fundamentals
- Cloud Computing

Create local development accounts for testing each role.

Clearly separate development seed data from production.

Use:

- ESLint
- Prettier
- Vitest
- React Testing Library
- Playwright where supported

Test:

- Authentication
- Role restrictions
- Free module access
- Paid course restrictions
- Payment verification
- Quizzes
- Assignments
- Certificate eligibility
- Course completion
- Responsive layouts
- Error handling

Check all routes, forms, buttons and navigation links.

Fix build errors, broken imports and TypeScript issues.

## 22. HOSTINGER DEPLOYMENT

Prepare the project for our existing Hostinger Business Web Hosting plan in India.

Requirements:

- Vite production build
- Deployable dist directory
- Apache-compatible .htaccess routing where required
- Correct SPA route fallback
- Static asset caching
- HTTPS configuration guidance
- Supabase environment configuration
- Custom domain configuration
- Authentication redirect URL configuration
- Payment webhook configuration
- Edge Function deployment instructions

Do not require Cloudflare Workers or a separate VPS.

Do not modify our existing company websites.
Do not deploy to production without explicit approval.

## 23. REQUIRED DELIVERABLES

Generate the following:

1. Complete frontend source code
2. Supabase database migrations
3. Supabase Edge Functions
4. Role-based security policies
5. Database seed data
6. Functional dashboards
7. Payment integration
8. AI integration
9. Certificate generation
10. Automated tests
11. README.md
12. SETUP.md
13. DEPLOYMENT.md
14. DATABASE.md
15. SECURITY.md
16. API documentation
17. .env.example
18. Production build configuration

## 24. EXECUTION INSTRUCTIONS

First inspect the current workspace and existing files.

If the project already exists, preserve working functionality and user changes.

If the project is empty, initialise the project.

Create a file named PROJECT_PROGRESS.md containing all development phases and implementation status.

Execute the project in the following order:

- Phase 1: Project setup and design system
- Phase 2: Public website and course catalogue
- Phase 3: Authentication and role management
- Phase 4: Supabase database and security policies
- Phase 5: Student dashboard and course player
- Phase 6: Teacher dashboard and course builder
- Phase 7: Admin dashboard
- Phase 8: Payments and subscriptions
- Phase 9: Quizzes and assignments
- Phase 10: Live classes and discussion forum
- Phase 11: AI learning assistant
- Phase 12: Certificates
- Phase 13: Security, testing and performance
- Phase 14: Hostinger deployment preparation

Start implementing immediately after creating the plan.

Do not simply explain how to build the website.
Actually create the project files and functional features.

Continue through the phases without waiting for confirmation after every phase.

Use local mocks only when external credentials are unavailable.
Clearly label mocked integrations and provide instructions for activating real services.

Never silently simulate successful payments, authentication or production API integrations.

Run installation, type checking, tests and production build commands when available.

Fix errors encountered during development.

If the context window becomes limited, update PROJECT_PROGRESS.md so development can continue in the next session without losing progress.

At completion, provide:

- Completed features
- Remaining features
- Test results
- Setup instructions
- Required API credentials
- Deployment instructions
- Known limitations

Build this as a real commercial education platform with professional design, maintainable code and secure architecture.

Begin implementation now.

---

## Appendix — Codex follow-up prompts

The following prompts are for separate sessions. Use the continuation prompt when resuming unfinished work and the security review prompt after implementation.

### Continuation prompt

~~~text
Read PROJECT_PROGRESS.md and inspect the existing codebase.

Continue implementing the remaining MAGTAN LMS development
phases from where you stopped.

Preserve all completed features and existing working code.

Run the project, identify incomplete functionality, resolve
errors, test all implemented features and update
PROJECT_PROGRESS.md.

Do not recreate the entire project.
Do not stop at explanations or recommendations.
Continue actual implementation.
~~~

### Final security review prompt

~~~text
Perform a defensive security and production-readiness
review of the MAGTAN LMS codebase.

Review authentication, role permissions, Supabase RLS
policies, sensitive environment variables, payment
verification, private file permissions, input validation,
dependency updates and error handling.

Review only the local codebase and authorised development
environment.

Correct insecure configurations and implementation mistakes.
Add regression tests for the intended access controls.

Create SECURITY_REVIEW.md documenting findings, fixes,
remaining concerns and production-readiness status.

Do not expose credentials or modify production data.
~~~
