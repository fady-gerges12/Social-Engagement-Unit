# Business Requirements Document (BRD)
## Social Engagement Unit – Consulting Platform

| Document Information | Details |
|---|---|
| Project Name | Social Engagement Unit |
| Document Type | Business Requirements Document (BRD) |
| Version | 1.0 |
| Project Type | Web-Based Consulting Platform |
| Frontend | HTML, CSS, Vanilla JavaScript |
| Backend | Node.js, Express.js |
| Database | MongoDB, Mongoose |
| Deployment | Railway |
| Language | Arabic (RTL) |

---

# 1. Project Overview and Objectives

## 1.1 Project Overview

The Social Engagement Unit is a college-based consulting unit that provides professional consulting services to small businesses and organizations.

The unit aims to support small businesses in improving their organizational structure, human resources management, communication, marketing, and recruitment processes.

The proposed website will serve as the unit's official digital platform, allowing visitors to explore the unit's services, learn about its departments and team members, create accounts, and submit consulting requests.

Registered clients will have access to a personal dashboard where they can track their submitted consulting requests, monitor their statuses, and view responses from the unit's employees.

The system will also include an administrative dashboard and an employee dashboard to manage website content, consulting requests, and client communication.

## 1.2 Project Objectives

The main objectives are:

1. Establish an official online presence for the Social Engagement Unit.
2. Present the consulting services offered by the unit.
3. Enable small businesses to submit consulting requests online.
4. Allow registered clients to track their consulting requests.
5. Enable employees to review requests, respond to clients, and update request statuses.
6. Provide administrators with complete website content management capabilities without requiring programming knowledge.
7. Centralize consulting requests and their responses in one platform.
8. Make the unit's contact information and communication channels manageable through the administrative dashboard.

## 1.3 Technology Stack

| Layer | Technology |
|---|---|
| Frontend | HTML5, CSS3, Vanilla JavaScript |
| Backend | Node.js |
| Backend Framework | Express.js |
| Database | MongoDB |
| ODM | Mongoose |
| Authentication | Password-based authentication |
| Deployment | Railway |
| Architecture | Client-Server Architecture |
| Communication | RESTful API |

---

# 2. User Roles and Permissions

The system will support four user roles.

## 2.1 Guest (Unauthenticated Visitor)

A guest is any visitor who accesses the website without creating an account or logging in.

**Permissions:**
- View the homepage.
- View consulting services.
- View the working process.
- View the unit's information and departments.
- View team members.
- View success stories when available.
- View contact information.
- Create a new account.
- Access the login page.

**Restrictions:**
- Cannot submit consulting requests.
- Cannot access client dashboards.
- Cannot access employee dashboards.
- Cannot access the admin dashboard.

## 2.2 Client

A client is a registered user who wants to receive consulting services.

**Permissions:**
- Log in to their account.
- Submit consulting requests.
- View their own submitted requests.
- Track the status of each request.
- View employee responses associated with their requests.

**Restrictions:**
- Cannot view other clients' requests.
- Cannot modify website content.
- Cannot access employee or admin dashboards.
- Cannot change the status of their requests.

## 2.3 Employee

An employee is an authorized member of the Social Engagement Unit responsible for handling consulting requests.

**Permissions:**
- Log in using their authorized credentials.
- View submitted consulting requests.
- Review request details.
- Write responses to clients.
- Update the status of consulting requests.
- View the response history represented by the current stored response.

**Restrictions:**
- Cannot access the admin dashboard.
- Cannot manage website content.
- Cannot manage administrative settings.
- Cannot access unauthorized client information outside the request-handling scope.

## 2.4 Administrator (Admin)

The administrator is responsible for managing the website and supervising its content and consulting requests.

**Permissions:**
- Log in to the admin dashboard.
- View submitted consulting requests.
- View registered users.
- Manage website content.
- Add, edit, and delete consulting services.
- Manage the working process steps.
- Manage departments.
- Manage team members.
- Manage success stories.
- Manage contact information and communication channels.
- Update phone numbers, WhatsApp numbers, email addresses, and social media links.
- View the information stored in the system.

**Restrictions:**
- All administrative operations require successful authentication and authorization.

## 2.5 Role Permissions Matrix

| Feature | Guest | Client | Employee | Admin |
|---|---|---|---|---|
| View Public Pages | Yes | Yes | Yes | Yes |
| Create Account | Yes | No | No | No |
| Submit Consultation | No | Yes | No | Yes |
| Track Own Requests | No | Yes | No | Yes |
| View All Requests | No | No | Yes | Yes |
| Respond to Requests | No | No | Yes | Yes |
| Change Request Status | No | No | Yes | Yes |
| Manage Website Content | No | No | No | Yes |
| Manage Contact Information | No | No | No | Yes |
| Manage Team and Departments | No | No | No | Yes |

---

# 3. User Stories and Acceptance Criteria

## US-01: View Homepage

**As a** Guest,

**I want to** access the homepage and understand the purpose of the Social Engagement Unit,

**So that** I can learn about the unit and its consulting services.

### Acceptance Criteria

- The homepage must display an introductory statement.
- A clearly visible "اطلب استشارة" button must be available.
- Clicking the button must redirect unauthenticated visitors to the login page.
- The homepage content must be manageable through the admin dashboard.

### Expected User Experience

The visitor opens the website, reads the introduction, and clicks the consultation button to start the consultation process.

## US-02: Create an Account

**As a** Guest,

**I want to** create an account,

**So that** I can submit and track consulting requests.

### Acceptance Criteria

- The registration page must contain the required account fields.
- The server must validate all submitted values.
- Passwords must be securely hashed before storage.
- The system must prevent duplicate accounts using the same email address.
- Successful registration must allow the user to authenticate as a Client.
- The user must not be able to assign themselves an Employee or Admin role.

### Expected User Experience

The visitor opens the registration page, enters their information, submits the form, and receives confirmation of successful registration.

## US-03: Submit a Consulting Request

**As a** Client,

**I want to** submit a consulting request,

**So that** the unit can understand my company's problem and provide assistance.

### Acceptance Criteria

- Only authenticated Clients can submit requests.
- The form must contain:
  - Company Name.
  - Business Field.
  - Problem Description.
  - WhatsApp Number.
- All required fields must be validated on the server.
- The authenticated user's ID must be associated with the request.
- The submit button must be disabled immediately after submission starts.
- Repeated submissions caused by multiple clicks must be prevented.
- The button must remain disabled until the request submission succeeds or fails.
- Successful submission must create exactly one consultation request.
- The request must appear in the client's dashboard.
- The request must become visible to authorized employees and administrators.

### Expected User Experience

The client logs in, opens the consultation form, enters the required information, and submits the request.

The system prevents duplicate submissions and displays a confirmation message after successful submission.

## US-04: Track Consulting Requests

**As a** Client,

**I want to** track my consulting requests,

**So that** I can know their current status and read the unit's responses.

### Acceptance Criteria

- The client dashboard must display only requests belonging to the authenticated client.
- Each request must display its current status.
- Each request must display its submission date.
- The response must appear in a dedicated section.
- If no response exists, the interface must display an appropriate pending-response message.
- Clients must not be able to access other clients' requests by changing request IDs.

### Expected User Experience

The client logs in, opens their dashboard, selects a request, and views its current status and the employee's response.

## US-05: View Consulting Requests as an Employee

**As an** Employee,

**I want to** view submitted consulting requests,

**So that** I can review and handle client problems.

### Acceptance Criteria

- Only authenticated Employees and authorized Admins can access the requests management interface.
- The employee must be able to view the request details.
- The request must include the company name, business field, problem description, WhatsApp number, and submission date.
- Unauthorized users must be denied access.

### Expected User Experience

The employee logs in and opens the employee dashboard to view submitted requests.

## US-06: Respond to a Consulting Request

**As an** Employee,

**I want to** write a response to a consulting request,

**So that** the client can receive feedback through their account.

### Acceptance Criteria

- The employee must be able to open a submitted request.
- A dedicated response field must be available.
- The employee must be able to save or update the response.
- The response must be stored in the database.
- The response must become visible in the corresponding client's dashboard.
- The response must be associated with the employee who submitted it.

### Expected User Experience

The employee opens a request, writes a response, and submits it. The client can then view the response from their account.

## US-07: Update Request Status

**As an** Employee,

**I want to** change the status of a consulting request,

**So that** clients can track the progress of their requests.

### Acceptance Criteria

- Employees must be able to update request statuses.
- The system must validate the new status against the allowed status values.
- The updated status must be saved in MongoDB.
- The updated status must appear in the client's dashboard.

### Expected User Experience

The employee selects a request, changes its status, and saves the update.

## US-08: Manage Website Content

**As an** Admin,

**I want to** manage website content through an administrative dashboard,

**So that** I can update the website without modifying source code.

### Acceptance Criteria

- Only authenticated Admins can access content management operations.
- The administrator must be able to add, edit, and delete the supported website content.
- Changes must be stored in MongoDB.
- Updated content must be reflected on the public website.
- The administrator must be able to manage services, departments, team members, working steps, success stories, and contact information.

### Expected User Experience

The administrator logs in, opens the dashboard, selects a content section, edits its information, and saves the changes.

## US-09: Manage Contact Information

**As an** Admin,

**I want to** manage the unit's contact information,

**So that** visitors can always access updated communication channels.

### Acceptance Criteria

- The admin must be able to update phone numbers.
- The admin must be able to update WhatsApp numbers.
- The admin must be able to update email addresses.
- The admin must be able to update social media links.
- Changes must be reflected on the Contact Us page.

### Expected User Experience

The administrator opens contact settings, edits the required information, and saves the changes.

## US-10: View Success Stories

**As a** Guest,

**I want to** view the unit's success stories,

**So that** I can understand the value of its consulting services.

### Acceptance Criteria

- The website must provide a dedicated success stories section.
- The administrator must be able to add, edit, and delete success stories.
- The section must support having no published stories initially.
- When no stories exist, the website must display an appropriate empty state.

### Expected User Experience

The visitor opens the success stories section and views the available stories.

---

# 4. Functional Requirements

## FR-01: Public Website

1. The system shall provide a public homepage.
2. The homepage shall display an introductory statement about the Social Engagement Unit.
3. The homepage shall provide a visible consultation request button.
4. The system shall provide a Services page.
5. The system shall provide a How We Work page.
6. The system shall provide an About Us and Team page.
7. The system shall provide a Success Stories page.
8. The system shall provide a Contact Us page.
9. Public content shall be retrieved from MongoDB.
10. Public website content shall be manageable through the Admin Dashboard.

## FR-02: User Registration and Authentication

1. The system shall provide a user registration page.
2. The system shall provide a login mechanism.
3. Users shall authenticate using their registered credentials.
4. Passwords shall never be stored in plain text.
5. The system shall prevent duplicate email registration.
6. The system shall maintain authenticated user sessions.
7. The system shall distinguish between Client, Employee, and Admin roles.
8. Users shall only access features permitted by their roles.
9. Admin and Employee accounts shall be authorized to access their respective dashboards.
10. The system shall reject unauthorized dashboard access.

## FR-03: Consultation Request Management

1. The system shall require authentication before accepting consultation requests.
2. The consultation form shall contain the required company information.
3. Each request shall be associated with the authenticated Client.
4. Each request shall have an initial status of Pending.
5. The system shall prevent duplicate form submissions caused by repeated button clicks.
6. The server shall validate all submitted fields.
7. Successfully submitted requests shall be stored in MongoDB.
8. Requests shall be accessible to authorized Employees and Admins.
9. Clients shall only be able to retrieve their own requests.

## FR-04: Client Dashboard

1. The system shall provide a dedicated dashboard for registered Clients.
2. The dashboard shall display the client's submitted requests.
3. The dashboard shall display the current status of each request.
4. The dashboard shall display the employee's response.
5. The dashboard shall distinguish between requests that have received responses and those that have not.
6. The system shall enforce ownership validation on every request retrieval operation.

## FR-05: Employee Dashboard

1. The system shall provide a dedicated Employee dashboard.
2. Employees shall be able to view submitted consultation requests.
3. Employees shall be able to view complete request details.
4. Employees shall be able to submit responses.
5. Employees shall be able to update request statuses.
6. The system shall record the employee responsible for the response.
7. Updates shall be immediately reflected in the corresponding client dashboard after successful retrieval of the updated data.

## FR-06: Admin Dashboard and CMS

The system shall provide an administrative dashboard that allows the Admin to manage website content without writing or modifying code.

The Admin shall be able to:

1. Manage the homepage introductory content.
2. Manage consulting services.
3. Manage How We Work steps.
4. Manage departments.
5. Manage team members.
6. Manage success stories.
7. Manage contact information.
8. Manage phone numbers.
9. Manage WhatsApp numbers.
10. Manage email addresses.
11. Manage social media links.
12. View registered users.
13. View submitted consultation requests.

## FR-07: Notifications

1. The system shall notify the unit when a new consultation request is submitted.
2. The notification shall be delivered through the configured email or WhatsApp notification channel.
3. The notification shall include the submitted request information.
4. Notification configuration shall be managed through environment variables and the required provider integration.
5. Notification delivery failure shall not cause a successfully stored consultation request to be lost.

**Implementation Note:** Automated WhatsApp notifications require an authorized WhatsApp Business API provider. An ordinary WhatsApp phone number alone does not provide automated server-side messaging.

## FR-08: Data Validation and Submission Control

1. All incoming data shall be validated on the backend.
2. Frontend validation shall be used for user experience only.
3. The server shall reject invalid data.
4. The server shall reject unauthorized operations.
5. The consultation submit button shall be disabled while a submission is being processed.
6. The frontend shall prevent repeated submissions during an active request.
7. The backend shall apply appropriate protection against duplicate submissions.

---

# 5. Non-Functional Requirements

## NFR-01: Security

1. Passwords must be hashed using a secure password hashing algorithm.
2. Authentication must be required for protected routes.
3. Role-Based Access Control (RBAC) must be implemented.
4. Admin endpoints must reject requests from unauthenticated users.
5. Employee endpoints must reject unauthorized roles.
6. Client requests must be protected against unauthorized access.
7. The backend must validate and sanitize incoming data.
8. Sensitive information must not be exposed in API responses.
9. Environment variables must be used for secrets and credentials.
10. Database connection credentials must not be exposed to the frontend.
11. Authentication cookies, if used, must be configured securely.
12. The system must prevent privilege escalation through user-submitted role values.

## NFR-02: Performance

1. Public pages should load efficiently.
2. API responses should avoid returning unnecessary database fields.
3. Database queries should retrieve only the required data.
4. The website should remain responsive under normal expected usage.

## NFR-03: Responsive Design

1. The website must support desktop screens.
2. The website must support tablets.
3. The website must support mobile devices.
4. Navigation and forms must remain usable on small screens.
5. Admin and Employee dashboards must adapt to different screen sizes.

## NFR-04: Arabic Language and RTL Support

1. Arabic shall be the primary interface language.
2. All website pages shall support Right-to-Left (RTL) layout.
3. The HTML document shall use the appropriate language and direction attributes.
4. Forms, tables, navigation, and dashboards shall support RTL presentation.
5. Arabic text shall be displayed correctly.
6. Responsive layouts shall preserve proper RTL alignment.

## NFR-05: Maintainability

1. Frontend code shall use HTML, CSS, and Vanilla JavaScript.
2. Backend code shall use Node.js and Express.js.
3. Database operations shall use Mongoose.
4. Business logic shall be separated from route definitions.
5. API endpoints shall follow a consistent structure.

## NFR-06: Deployment and Availability

1. The application shall be deployed on Railway.
2. The backend shall use environment variables for configuration.
3. The application shall connect to the configured MongoDB database.
4. The application shall use a production-ready configuration.

---

# 6. Database Design and Data Model

## 6.1 Database Overview

The application shall use MongoDB as its primary database.

Mongoose shall be used to define schemas, validate data, and establish relationships between collections.

The database shall contain the following collections:

| Collection | Purpose |
|---|---|
| users | Store Clients, Employees, and Admin accounts |
| consultationRequests | Store consultation requests and employee responses |
| services | Store consulting services |
| workSteps | Store the How We Work process |
| departments | Store unit departments |
| teamMembers | Store department members |
| successStories | Store success stories |
| siteContent | Store homepage and general website content |
| contactSettings | Store contact information and social media links |

## 6.2 Users Collection

**Collection Name:** `users`

| Field | Type | Required | Description |
|---|---|---|---|
| _id | ObjectId | Yes | Unique user identifier |
| name | String | Yes | User's full name |
| email | String | Yes | Unique email address |
| password | String | Yes | Hashed password |
| role | String | Yes | client, employee, admin |
| createdAt | Date | Yes | Account creation date |
| updatedAt | Date | Yes | Last update date |

**Constraints:**
- `email` must be unique.
- `password` must contain a hashed value.
- `role` must be restricted to the allowed values.
- Public registration must always assign the `client` role.
- Employee and Admin accounts must not be created through public registration.

## 6.3 Consultation Requests Collection

**Collection Name:** `consultationRequests`

| Field | Type | Required | Description |
|---|---|---|---|
| _id | ObjectId | Yes | Unique request identifier |
| clientId | ObjectId | Yes | Reference to users |
| companyName | String | Yes | Company name |
| businessField | String | Yes | Company's business field |
| problemDescription | String | Yes | Description of the problem |
| whatsappNumber | String | Yes | Client's WhatsApp number |
| status | String | Yes | Request status |
| employeeResponse | String | No | Employee's response |
| respondedBy | ObjectId | No | Reference to users |
| createdAt | Date | Yes | Submission date |
| updatedAt | Date | Yes | Last modification date |

**Relationships:**
- `clientId` references `users._id`.
- `respondedBy` references `users._id`.

**Allowed Status Values:**

| Value | Meaning |
|---|---|
| pending | Newly submitted request |
| in_progress | Request is being handled |
| replied | Employee has responded |
| closed | Request has been closed |

**Business Rules:**
- Every request must belong to one Client.
- A request must initially have the `pending` status.
- The employee response is optional until an employee responds.
- `respondedBy` must identify the Employee or Admin who submitted the response.
- Only authorized Employees and Admins can update the response and status.

## 6.4 Services Collection

**Collection Name:** `services`

| Field | Type | Required | Description |
|---|---|---|---|
| _id | ObjectId | Yes | Unique service identifier |
| title | String | Yes | Service title |
| description | String | Yes | Service description |
| createdAt | Date | Yes | Creation date |
| updatedAt | Date | Yes | Last update date |

The Admin shall be able to add, edit, and delete services.

## 6.5 Work Steps Collection

**Collection Name:** `workSteps`

| Field | Type | Required | Description |
|---|---|---|---|
| _id | ObjectId | Yes | Unique step identifier |
| title | String | Yes | Step title |
| description | String | Yes | Step description |
| order | Number | Yes | Display order |
| createdAt | Date | Yes | Creation date |
| updatedAt | Date | Yes | Last update date |

The Admin shall be able to manage the working process steps and their display order.

## 6.6 Departments Collection

**Collection Name:** `departments`

| Field | Type | Required | Description |
|---|---|---|---|
| _id | ObjectId | Yes | Unique department identifier |
| name | String | Yes | Department name |
| description | String | Yes | Department description |
| createdAt | Date | Yes | Creation date |
| updatedAt | Date | Yes | Last update date |

## 6.7 Team Members Collection

**Collection Name:** `teamMembers`

| Field | Type | Required | Description |
|---|---|---|---|
| _id | ObjectId | Yes | Unique member identifier |
| name | String | Yes | Member name |
| position | String | Yes | Member position |
| departmentId | ObjectId | Yes | Reference to departments |
| createdAt | Date | Yes | Creation date |
| updatedAt | Date | Yes | Last update date |

**Relationship:**
- `departmentId` references `departments._id`.
- One department can contain multiple team members.

## 6.8 Success Stories Collection

**Collection Name:** `successStories`

| Field | Type | Required | Description |
|---|---|---|---|
| _id | ObjectId | Yes | Unique story identifier |
| title | String | Yes | Story title |
| description | String | Yes | Story description |
| createdAt | Date | Yes | Creation date |
| updatedAt | Date | Yes | Last update date |

The collection may initially be empty.

## 6.9 Site Content Collection

**Collection Name:** `siteContent`

| Field | Type | Required | Description |
|---|---|---|---|
| _id | ObjectId | Yes | Unique content identifier |
| section | String | Yes | Content section identifier |
| title | String | Yes | Section title |
| description | String | Yes | Section description |
| updatedAt | Date | Yes | Last update date |

**Purpose:**

This collection shall store editable general website content, including the homepage introductory statement.

The `section` field shall identify the content section.

## 6.10 Contact Settings Collection

**Collection Name:** `contactSettings`

| Field | Type | Required | Description |
|---|---|---|---|
| _id | ObjectId | Yes | Unique settings identifier |
| phoneNumbers | Array of String | No | Contact phone numbers |
| whatsappNumbers | Array of String | No | WhatsApp numbers |
| emailAddresses | Array of String | No | Contact email addresses |
| socialLinks | Array of Object | No | Social media links |
| updatedAt | Date | Yes | Last update date |

**Social Link Object:**

| Field | Type | Required |
|---|---|---|
| platform | String | Yes |
| url | String | Yes |

The Admin shall be able to update all contact settings through the dashboard.

## 6.11 Database Relationships

- One User (Client) can have multiple Consultation Requests.
- Each Consultation Request belongs to one Client.
- One User (Employee) can respond to multiple Consultation Requests.
- Each Consultation Request can have one currently stored employee response.
- One Department can contain multiple Team Members.
- Website content collections are managed by the Admin.

---

# 7. API Specifications

## 7.1 API Conventions

**Base URL:**

`/api`

**Content Type:**

`application/json`

**Authentication:**

Protected endpoints require a valid authenticated session or token, according to the implemented authentication mechanism.

**Authorization:**

Each protected endpoint must verify the user's role and permissions on the backend.

**Standard Response Structure:**

Successful response:

```json
{
  "success": true,
  "message": "تم تنفيذ العملية بنجاح",
  "data": {}
}
```

Error response:

```json
{
  "success": false,
  "message": "حدث خطأ أثناء تنفيذ العملية"
}
```

## 7.2 Authentication Endpoints

| Method | Endpoint | Description | Access |
|---|---|---|---|
| POST | `/api/المستخدمون/تسجيل` | إنشاء حساب جديد | Public |
| POST | `/api/المستخدمون/دخول` | تسجيل الدخول | Public |
| POST | `/api/المستخدمون/خروج` | تسجيل الخروج | Authenticated |

### Registration Request

`POST /api/المستخدمون/تسجيل`

**Request Body:**

```json
{
  "name": "Ahmed Mohamed",
  "email": "ahmed@example.com",
  "password": "SecurePassword123"
}
```

**Success Response:**

```json
{
  "success": true,
  "message": "تم إنشاء الحساب بنجاح"
}
```

**Possible Errors:**
- 400: Invalid input.
- 409: Email already exists.
- 500: Internal server error.

### Login Request

`POST /api/المستخدمون/دخول`

**Request Body:**

```json
{
  "email": "ahmed@example.com",
  "password": "SecurePassword123"
}
```

**Possible Responses:**
- 200: Login successful.
- 400: Invalid input.
- 401: Invalid credentials.
- 500: Internal server error.

## 7.3 Public Website Endpoints

| Method | Endpoint | Description | Access |
|---|---|---|---|
| GET | `/api/الموقع/الرئيسية` | جلب محتوى الصفحة الرئيسية | Public |
| GET | `/api/الخدمات` | عرض الخدمات | Public |
| GET | `/api/خطوات-العمل` | عرض خطوات العمل | Public |
| GET | `/api/الأقسام` | عرض أقسام الوحدة | Public |
| GET | `/api/أعضاء-الفريق` | عرض أعضاء الفريق | Public |
| GET | `/api/قصص-النجاح` | عرض قصص النجاح | Public |
| GET | `/api/التواصل` | عرض بيانات التواصل | Public |

## 7.4 Client Consultation Endpoints

| Method | Endpoint | Description | Access |
|---|---|---|---|
| POST | `/api/طلبات-الاستشارة` | إرسال طلب استشارة | Client |
| GET | `/api/طلبات-الاستشارة/طلباتي` | عرض طلبات العميل | Client |
| GET | `/api/طلبات-الاستشارة/:id` | عرض تفاصيل طلب معين | Request Owner |

### Submit Consultation Request

`POST /api/طلبات-الاستشارة`

**Request Body:**

```json
{
  "companyName": "ABC Company",
  "businessField": "Marketing",
  "problemDescription": "We need assistance organizing our marketing department.",
  "whatsappNumber": "+201000000000"
}
```

**Backend Responsibilities:**
1. Verify authentication.
2. Verify that the authenticated user has the Client role.
3. Validate all submitted fields.
4. Retrieve the Client ID from the authenticated session or token.
5. Create the consultation request.
6. Set the initial status to `pending`.
7. Save the request in MongoDB.
8. Trigger the configured notification process.
9. Return the creation result.

**Success Response:**

```json
{
  "success": true,
  "message": "تم إرسال طلب الاستشارة بنجاح",
  "data": {
    "id": "REQUEST_OBJECT_ID",
    "status": "pending"
  }
}
```

**Possible Errors:**
- 400: Invalid request data.
- 401: Authentication required.
- 403: Unauthorized role.
- 500: Internal server error.

### Get Client Requests

`GET /api/طلبات-الاستشارة/طلباتي`

**Backend Responsibilities:**
- Identify the authenticated Client.
- Retrieve only requests belonging to that Client.
- Return request status and employee response.

### Get Request Details

`GET /api/طلبات-الاستشارة/:id`

**Access:** Authenticated Request Owner.

The backend must verify that the requested document belongs to the authenticated Client before returning its information.

## 7.5 Employee Endpoints

| Method | Endpoint | Description | Access |
|---|---|---|---|
| GET | `/api/الموظفون/الطلبات` | عرض جميع طلبات الاستشارة | Employee, Admin |
| GET | `/api/الموظفون/الطلبات/:id` | عرض تفاصيل الطلب | Employee, Admin |
| PUT | `/api/الموظفون/الطلبات/:id/الرد` | إرسال أو تحديث رد الموظف | Employee, Admin |
| PATCH | `/api/الموظفون/الطلبات/:id/الحالة` | تغيير حالة الطلب | Employee, Admin |

### Submit Employee Response

`PUT /api/الموظفون/الطلبات/:id/الرد`

**Request Body:**

```json
{
  "employeeResponse": "We recommend restructuring your marketing department."
}
```

**Backend Responsibilities:**
- Verify the user's Employee or Admin role.
- Validate the request ID.
- Validate the response content.
- Store the employee response.
- Store the authenticated user's ID in `respondedBy`.
- Update the request's `updatedAt` value.

### Update Request Status

`PATCH /api/الموظفون/الطلبات/:id/الحالة`

**Request Body:**

```json
{
  "status": "in_progress"
}
```

**Allowed Values:**

`pending`, `in_progress`, `replied`, `closed`.

The server must reject any status outside these values.

## 7.6 Admin Dashboard Endpoints

All endpoints in this section require an authenticated Admin.

### Admin Overview

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/الإدارة/المستخدمون` | عرض المستخدمين |
| GET | `/api/الإدارة/الطلبات` | عرض جميع طلبات الاستشارة |

### Services Management

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/الإدارة/الخدمات` | إضافة خدمة |
| PUT | `/api/الإدارة/الخدمات/:id` | تعديل خدمة |
| DELETE | `/api/الإدارة/الخدمات/:id` | حذف خدمة |

### Work Steps Management

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/الإدارة/خطوات-العمل` | إضافة خطوة |
| PUT | `/api/الإدارة/خطوات-العمل/:id` | تعديل خطوة |
| DELETE | `/api/الإدارة/خطوات-العمل/:id` | حذف خطوة |

### Departments Management

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/الإدارة/الأقسام` | إضافة قسم |
| PUT | `/api/الإدارة/الأقسام/:id` | تعديل قسم |
| DELETE | `/api/الإدارة/الأقسام/:id` | حذف قسم |

### Team Members Management

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/الإدارة/أعضاء-الفريق` | إضافة عضو |
| PUT | `/api/الإدارة/أعضاء-الفريق/:id` | تعديل عضو |
| DELETE | `/api/الإدارة/أعضاء-الفريق/:id` | حذف عضو |

### Success Stories Management

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/الإدارة/قصص-النجاح` | إضافة قصة نجاح |
| PUT | `/api/الإدارة/قصص-النجاح/:id` | تعديل قصة نجاح |
| DELETE | `/api/الإدارة/قصص-النجاح/:id` | حذف قصة نجاح |

### Website Content Management

| Method | Endpoint | Description |
|---|---|---|
| PUT | `/api/الإدارة/محتوى-الموقع/:id` | تعديل محتوى الموقع |

### Contact Settings Management

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/الإدارة/بيانات-التواصل` | عرض إعدادات التواصل |
| PUT | `/api/الإدارة/بيانات-التواصل` | تعديل إعدادات التواصل |

**Important Authorization Rules:**

- All Admin endpoints must verify authentication and the Admin role.
- Hiding dashboard links in the frontend is not sufficient security.
- The backend must reject unauthorized requests independently of frontend behavior.
- A Client must never be able to gain Admin or Employee permissions by modifying request data.
- Request ownership must be checked on every client-specific request endpoint.

---

# 8. Environment Variables

The following environment variables are required for deployment and application configuration.

| Variable | Purpose | Required |
|---|---|---|
| PORT | Backend server port | No, Railway may provide it |
| MONGODB_URI | MongoDB connection string | Yes |
| JWT_SECRET | Secret key for JWT authentication, if JWT is used | Conditional |
| SESSION_SECRET | Secret key for session authentication, if sessions are used | Conditional |
| NODE_ENV | Application environment | Yes |
| ADMIN_EMAIL | Initial Admin email | Yes |
| ADMIN_PASSWORD | Initial Admin password | Yes |
| SMTP_HOST | SMTP server hostname | Conditional |
| SMTP_PORT | SMTP server port | Conditional |
| SMTP_USER | SMTP authentication username | Conditional |
| SMTP_PASSWORD | SMTP authentication password | Conditional |
| NOTIFICATION_EMAIL | Email receiving new consultation notifications | Conditional |
| WHATSAPP_API_URL | WhatsApp Business API endpoint | Conditional |
| WHATSAPP_API_TOKEN | WhatsApp Business API access token | Conditional |
| WHATSAPP_PHONE_NUMBER_ID | WhatsApp Business phone number identifier | Conditional |

**Configuration Notes:**

1. Only one authentication strategy should be implemented: JWT or session-based authentication.
2. The corresponding authentication secret must be configured.
3. SMTP variables are required when email notifications are enabled.
4. WhatsApp API variables are required when automated WhatsApp notifications are enabled.
5. The initial Admin account must be initialized securely on the backend.
6. Admin credentials must never be hardcoded into frontend files.
7. All sensitive environment variables must be configured through Railway environment settings.

---

# 9. Out of Scope

The following features are explicitly excluded from the current project scope unless separately approved.

1. Online payments and payment gateway integration.
2. Appointment scheduling and calendar management.
3. Real-time chat or live messaging between clients and employees.
4. Video conferencing or online consulting sessions.
5. AI-powered consulting or automated problem analysis.
6. Mobile applications for Android or iOS.
7. Multi-language interface beyond the specified Arabic interface.
8. Advanced analytics and business intelligence dashboards.
9. Automated email marketing campaigns.
10. External CRM integrations.
11. Customer ratings and review systems.
12. Subscription plans and paid membership systems.
13. File attachments and document uploads in consultation requests.
14. Advanced notification history and notification center.
15. Complex employee workload assignment and task management.

---

# End of Document

**Document:** Social Engagement Unit – Business Requirements Document

**Version:** 1.0

**Status:** Initial Requirements Specification