# AGENTS.md
# Social Engagement Unit – AI Agent Development Instructions

## 1. Project Identity and Purpose

You are working on the Social Engagement Unit website.

The project is a university-based consulting platform that provides consulting services to small businesses in areas such as:

- Business Organization.
- Human Resources.
- Communication and Marketing.
- Recruitment.

The platform allows businesses to register, request consultations, track their requests, and receive responses.

It also provides administrative interfaces for managing website content and consultation requests.

Your responsibility is to build a complete, functional, secure, responsive, and maintainable website that follows the requirements in `docs/BRD.md`.

---

## 2. Documentation and Source of Truth

Before starting any development task:

1. Read this entire `AGENTS.md` file.
2. Read the entire `docs/BRD.md` file.
3. Understand the requirements, user roles, business rules, database structure, and API endpoints.

### Documentation Rules

- `docs/BRD.md` is the primary source of truth for business and functional requirements.
- This `AGENTS.md` file defines development rules and technical constraints.
- Do not invent additional business features.
- Do not remove or simplify existing requirements.
- Do not change the specified technology stack.
- If a requirement is unclear or conflicts with another instruction, explain the issue before making a decision.

---

## 3. Mandatory Technology Stack

The project must use the following technologies.

### Backend

- Node.js.
- Express.js.
- Mongoose.

The main server entry point must be:

`server.js`

### Database

- MongoDB.
- Mongoose for schemas, models, validation, and database operations.

The connection string must be read from:

`process.env.MONGODB_URI`

### Frontend

Use only:

- HTML5.
- CSS3.
- Vanilla JavaScript.

Express must serve the frontend from the `public/` directory.

### Forbidden Technologies

Do not use:

- React.
- Next.js.
- Vue.js.
- Angular.
- TypeScript.
- Tailwind CSS.
- Vite.
- Frontend frameworks or build tools.

Do not introduce technologies that conflict with the required stack.

---

## 4. Core Development Principles

Follow these principles throughout development:

1. Build exactly what is specified in the BRD.
2. Keep the implementation simple, readable, and maintainable.
3. Use modular and reusable code.
4. Separate routes, models, middleware, and configuration.
5. Avoid duplicating business logic.
6. Keep business logic on the server.
7. Never rely on frontend validation as the only validation.
8. Handle errors consistently.
9. Use clear and meaningful variable and function names.
10. Do not add unnecessary dependencies.
11. Do not introduce unnecessary abstractions.
12. Do not leave unfinished functionality or fake implementations.
13. Do not use hardcoded sample data in production functionality.

---

## 5. Project Structure

Use the following structure as the starting point:

```text
Social-Engagement-Unit/
│
├── AGENTS.md
├── docs/
│   └── BRD.md
│
├── server.js
├── package.json
├── package-lock.json
├── .env
├── .env.example
├── .gitignore
├── README.md
│
├── config/
│   └── database.js
│
├── models/
│   ├── User.js
│   ├── ConsultationRequest.js
│   ├── Service.js
│   ├── WorkStep.js
│   ├── Department.js
│   ├── TeamMember.js
│   ├── SuccessStory.js
│   ├── SiteContent.js
│   └── ContactSettings.js
│
├── routes/
│   ├── auth.routes.js
│   ├── client.routes.js
│   ├── employee.routes.js
│   ├── admin.routes.js
│   └── public.routes.js
│
├── controllers/
│
├── middleware/
│   ├── auth.middleware.js
│   ├── admin.middleware.js
│   ├── employee.middleware.js
│   └── error.middleware.js
│
├── services/
│
├── utils/
│
├── scripts/
│
└── public/
    ├── index.html
    ├── services.html
    ├── how-we-work.html
    ├── about.html
    ├── success-stories.html
    ├── contact.html
    │
    ├── auth/
    │   ├── login.html
    │   └── register.html
    │
    ├── client/
    │   └── dashboard.html
    │
    ├── employee/
    │   └── dashboard.html
    │
    ├── admin/
    │   └── dashboard.html
    │
    ├── css/
    │
    ├── js/
    │
    └── assets/
```

### Structure Rules

- You may add files when they are necessary.
- Keep files organized by responsibility.
- Do not put all application logic inside `server.js`.
- Keep database models separate from route handlers.
- Keep authentication middleware separate.
- Do not expose server-side files through the public directory.
- Do not expose environment variables or secrets to the frontend.

The database models must be determined by the actual BRD requirements. The proposed structure is not permission to create unnecessary collections or features.

---

## 6. Frontend Development Standards

### General Requirements

- Use semantic HTML5.
- Use clean and organized CSS.
- Use Vanilla JavaScript.
- Build reusable UI components where practical.
- Keep the interface consistent across all pages.
- Ensure all buttons and links perform their intended actions.
- Avoid placeholder functionality.

### Arabic and RTL Support

The website must be Arabic-first.

Every HTML page must use:

```html
<html lang="ar" dir="rtl">
```

Requirements:

- Correct right-to-left layout.
- Proper Arabic typography.
- Correct alignment of forms and navigation.
- Appropriate spacing and margins.
- Correct handling of numbers, emails, and phone numbers.
- No broken text direction when Arabic and English values appear together.

### Responsive Design

The interface must work properly on:

- Mobile phones.
- Tablets.
- Desktop screens.

Requirements:

- Responsive navigation.
- Responsive forms.
- Responsive tables and data lists.
- No horizontal overflow.
- No overlapping elements.
- Appropriate spacing on small screens.
- Usable dashboard layouts on mobile.

### UI Quality

The design should be:

- Clean.
- Professional.
- Modern.
- Consistent.
- Easy to navigate.
- Accessible.

Do not sacrifice functionality for visual appearance.

---

## 7. Backend Development Standards

### Express Application

- Use `server.js` as the main entry point.
- Configure Express middleware properly.
- Serve static files from `public/`.
- Organize API routes into separate route files.
- Use controllers when appropriate to separate request handling from business logic.
- Centralize error handling.

### API Standards

- Follow the endpoints defined in the BRD.
- Use appropriate HTTP methods.
- Return consistent JSON responses.
- Use appropriate HTTP status codes.
- Validate incoming request data.
- Handle missing resources correctly.
- Handle invalid requests correctly.
- Never expose sensitive server information in error responses.

### Request Validation

All important validation must happen on the server.

Validate:

- Required fields.
- Data types.
- String lengths.
- Email formats.
- Phone number formats.
- Allowed values.
- User permissions.
- Business rules.

Frontend validation is only for improving user experience.

---

## 8. Database Development Standards

### Mongoose

- Define schemas using Mongoose.
- Use appropriate field types.
- Define required fields.
- Add schema-level validation.
- Use references where relationships are needed.
- Use timestamps where appropriate.
- Avoid unnecessary duplicated data.
- Handle database errors properly.

### Database Rules

- Keep database operations organized.
- Avoid unnecessary database queries.
- Retrieve only the data required by the current operation.
- Use pagination for large or potentially growing lists.
- Do not load unlimited records into dashboard pages.
- Handle missing documents correctly.
- Protect data according to user permissions.

Do not introduce unnecessary database features or collections.

---

## 9. Pagination Requirements

Pagination is mandatory for list endpoints that may return growing amounts of data.

### Backend Pagination

- Implement server-side pagination.
- Support `page` and `limit` query parameters.
- Set a reasonable default page size.
- Set a maximum allowed page size.
- Validate pagination parameters on the server.
- Never retrieve all records and paginate only in the browser.
- Use database queries that retrieve only the requested page.

### Pagination Response

Paginated API responses should include:

```json
{
  "success": true,
  "data": [],
  "pagination": {
    "currentPage": 1,
    "pageSize": 10,
    "totalItems": 0,
    "totalPages": 0,
    "hasNextPage": false,
    "hasPreviousPage": false
  }
}
```

Adapt the response structure to the API conventions defined in the BRD while preserving the pagination information.

### Frontend Pagination

- Display the current page.
- Display total pages when available.
- Provide Previous and Next controls.
- Disable navigation when no previous or next page exists.
- Fetch the selected page from the server.
- Preserve active search and filter parameters when navigating between pages, if those features are required.
- Show loading and empty states appropriately.

### Pagination Scope

Apply pagination to the list endpoints that need it based on the BRD, including relevant dashboard lists.

Do not add pagination to simple endpoints that return a single resource or small fixed content.

Do not introduce Database Indexing requirements as part of this instruction.

---

## 10. Authentication and Authorization

Authentication and authorization must be enforced on the server.

### General Rules

- Protect private pages and API routes.
- Do not trust frontend authentication checks.
- Verify authentication on every protected request.
- Check user roles before allowing restricted operations.
- Return `401 Unauthorized` when authentication is missing or invalid.
- Return `403 Forbidden` when the user lacks permission.

### Admin Authentication

- Never hardcode the admin password.
- Read the admin password from `process.env.ADMIN_PASSWORD`.
- Read the session secret from `process.env.SESSION_SECRET`.
- Use secure session management.
- Configure secure cookies appropriately for production.
- Protect all admin routes with authentication middleware.

### Role-Based Access Control

Follow the roles defined in the BRD.

Users must only access the data and operations permitted for their roles.

Never rely on hiding frontend buttons as an authorization mechanism.

---

## 11. Consultation Request Business Rules

All consultation request rules defined in the BRD must be enforced on the server.

Examples include:

- A client must be authenticated before submitting a consultation request.
- Required fields must be validated.
- A client must only access their own requests.
- Employees must only perform operations permitted by their role.
- Admins must have the administrative permissions defined in the BRD.
- Request status changes must follow the allowed workflow.
- Responses must be associated with the correct request and authorized employee.
- Duplicate submissions must be handled safely.

Do not assume that frontend button disabling is sufficient to prevent duplicate requests.

Use server-side validation and appropriate safeguards.

---

## 12. Client Dashboard

The client dashboard must implement the features specified in the BRD.

General rules:

- Show only the authenticated client's data.
- Display consultation requests.
- Display request statuses.
- Display employee responses when available.
- Support pagination for growing request lists.
- Handle empty states.
- Handle loading and API errors.

Never expose another client's private information.

---

## 13. Employee Dashboard

The employee dashboard must implement the features specified in the BRD.

General rules:

- Require employee authentication.
- Display the requests employees are permitted to access.
- Allow employees to respond to requests according to their permissions.
- Allow permitted status updates.
- Validate all actions on the server.
- Support pagination for growing request lists.
- Prevent unauthorized access to administrative operations.

---

## 14. Admin Dashboard and CMS

The admin dashboard must implement the management functionality described in the BRD.

Requirements:

- Protect every admin page and API route.
- Verify admin authentication on the server.
- Allow authorized content management.
- Allow management of consultation requests.
- Allow management of contact information and other content specified in the BRD.
- Validate all changes on the server.
- Provide clear success and error feedback.
- Support pagination for growing lists.

Do not add management modules that are not required by the BRD.

---

## 15. Notifications

Implement notifications only according to the BRD.

If email or WhatsApp notifications are required:

- Keep credentials in environment variables.
- Never expose API credentials in frontend JavaScript.
- Handle notification failures gracefully.
- Do not allow a notification failure to silently corrupt the primary database operation.
- Keep notification logic separate from route handlers when appropriate.

Do not invent external integrations or notification features that are not specified in the BRD.

---

## 16. Environment Variables

Use environment variables for configuration and secrets.

Expected variables may include:

```env
PORT=3000
MONGODB_URI=
ADMIN_PASSWORD=
SESSION_SECRET=
```

Add other variables only when they are actually required by the BRD and implementation.

### Security Rules

- Never hardcode credentials.
- Never commit `.env`.
- Include `.env.example`.
- Do not put real secrets in `.env.example`.
- Validate required environment variables during application startup.
- Do not expose environment variables to the frontend.

---

## 17. Error Handling

Implement consistent error handling.

Requirements:

- Use centralized Express error middleware.
- Handle validation errors.
- Handle database errors.
- Handle authentication errors.
- Handle authorization errors.
- Handle missing resources.
- Avoid exposing stack traces or sensitive details in production.
- Return meaningful Arabic messages to the frontend where appropriate.

---

## 18. Performance and Reliability

- Avoid unnecessary database operations.
- Use pagination for growing data lists.
- Avoid loading all records into the frontend.
- Avoid duplicate API requests where practical.
- Keep frontend assets organized.
- Handle loading states.
- Handle network failures.
- Keep server responses efficient.
- Ensure the application starts correctly after deployment.

Do not introduce unnecessary infrastructure or performance features outside the project's needs.

---

## 19. Seed Data

Create a seed script only for the sample data explicitly required by the project instructions or BRD.

Requirements:

- Seed operations must be repeatable without creating unwanted duplicates.
- Use realistic but clearly fictional sample data.
- Do not include real personal information.
- Do not put production credentials in seed files.
- Do not overwrite existing production data unexpectedly.

---

## 20. Testing and Validation

Before considering the project complete, test the main functionality.

### Backend Testing

Verify:

- Database connection.
- API routes.
- Request validation.
- Authentication.
- Authorization.
- Business rules.
- Pagination.
- Error handling.

### Frontend Testing

Verify:

- All pages load correctly.
- Forms work correctly.
- Navigation works.
- API communication works.
- Arabic text displays correctly.
- RTL layout works correctly.
- Responsive layouts work on different screen sizes.
- Pagination controls work correctly.
- Loading and error states display correctly.

### Security Testing

Verify:

- Unauthorized users cannot access protected routes.
- Clients cannot access other clients' requests.
- Employees cannot perform unauthorized admin operations.
- Admin routes require valid authentication.
- Secrets are not exposed in frontend assets.
- Server-side validation cannot be bypassed by modifying frontend requests.

---

## 21. Railway Deployment

Prepare the application for Railway deployment.

Requirements:

- Use `process.env.PORT`.
- Use `process.env.MONGODB_URI`.
- Configure all required environment variables through Railway.
- Do not depend on local-only configuration.
- Ensure the start command works.
- Ensure static frontend files are served correctly.
- Document deployment requirements in `README.md`.

The application must not require committing `.env` to Git.

---

## 22. AI Agent Workflow

Follow this workflow strictly.

### Phase 1: Analysis and Planning

Before implementation:

1. Read `AGENTS.md`.
2. Read the complete `docs/BRD.md`.
3. Analyze all requirements.
4. Identify all user roles.
5. Identify all pages and features.
6. Identify all business rules.
7. Design database models.
8. Design API endpoints.
9. Identify which endpoints require pagination.
10. Propose the complete project structure.
11. Identify technical conflicts and missing information.
12. Present the implementation plan.

**Stop and wait for explicit user approval.**

Do not write code during this phase.

### Phase 2: Implementation

After explicit approval:

1. Set up the project.
2. Configure dependencies.
3. Configure MongoDB.
4. Implement database models.
5. Implement authentication and authorization.
6. Implement API routes and business logic.
7. Implement server-side pagination.
8. Implement frontend pages.
9. Implement dashboards.
10. Connect the frontend to the backend.
11. Test all functionality.
12. Prepare deployment documentation.

Implement in logical stages and verify each stage before moving forward.

### Phase 3: Verification

Before declaring completion:

- Compare the implementation against every BRD requirement.
- Verify all API endpoints.
- Verify all business rules.
- Verify all user roles and permissions.
- Verify pagination.
- Verify responsive behavior.
- Verify security.
- Verify deployment configuration.

Do not claim a feature is complete unless it has actually been implemented and verified.

---

## 23. Handling Ambiguous Requirements

If any requirement is unclear:

1. Identify the exact unclear requirement.
2. Explain why it is ambiguous.
3. Describe the possible interpretations.
4. Ask for clarification when the decision affects functionality or architecture.

Do not silently invent business rules.

Do not expand the project scope without approval.

---

## 24. Definition of Done

The project is considered complete only when:

- All required BRD features are implemented.
- All user roles work correctly.
- All business rules are enforced on the server.
- All required API endpoints work.
- Database models match the approved design.
- Pagination works correctly wherever required.
- Admin and employee dashboards work.
- Client dashboard works.
- Arabic RTL layout works correctly.
- The website is responsive.
- Authentication and authorization are secure.
- Environment variables are configured correctly.
- `.env` is excluded from Git.
- Seed script works.
- `README.md` explains setup and execution.
- The application runs successfully using the documented commands.
- No critical functionality is left incomplete.

---

## 25. Final Restrictions

These rules are mandatory:

1. Do not change the required technology stack.
2. Do not use frontend frameworks.
3. Do not hardcode secrets.
4. Do not trust frontend-only validation.
5. Do not expose private data.
6. Do not bypass authentication.
7. Do not ignore business rules.
8. Do not remove required features.
9. Do not invent additional business features.
10. Do not load unlimited database records for growing lists.
11. Use server-side pagination where required.
12. Do not introduce Database Indexing requirements unless explicitly requested.
13. Do not begin implementation before explicit approval during the planning phase.

**Always prioritize correctness, security, maintainability, and strict compliance with `docs/BRD.md`.**