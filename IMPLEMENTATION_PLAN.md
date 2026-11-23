# WedPlan Implementation Plan

## Project Status: 2026-11-23

### ✅ Completed Features

1. **Authentication System**
   - ✅ Better Auth integration
   - ✅ Email/Password login
   - ✅ JWT token generation
   - ✅ Role-based authentication (user, vendor, admin)
   - ✅ Protected routes

2. **Backend API (Express)**
   - ✅ RESTful API structure
   - ✅ MongoDB integration
   - ✅ JWT authentication middleware
   - ✅ Role-based authorization
   - ✅ CORS configuration
   - ✅ Rate limiting

3. **Services Module**
   - ✅ Public services listing
   - ✅ Service detail view
   - ✅ Vendor service CRUD
   - ✅ Service approval workflow (pending → approved → active)
   - ✅ Search and filter services

4. **Bookings Module**
   - ✅ Customer booking requests
   - ✅ Vendor booking management
   - ✅ Accept/Reject bookings
   - ✅ Cancel pending bookings
   - ✅ Duplicate booking prevention

5. **Dashboard Structure**
   - ✅ Customer dashboard layout
   - ✅ Vendor dashboard layout
   - ✅ Admin dashboard layout
   - ✅ Role-based navigation

6. **Admin Features**
   - ✅ User management (list, search)
   - ✅ Service management (list, approve/reject)
   - ✅ Credentials set in .env

---

## 🔄 In Progress / To Be Implemented

### Priority 1: Critical Missing Features

#### 1.1 Homepage Design ⏳
**Status**: Not started
**Requirements**:
- [ ] Banner/Hero section with CTA
- [ ] Featured services (6 services from DB)
- [ ] Service categories section
- [ ] "Why Choose WedPlan" section
- [ ] Additional custom section
- [ ] Framer Motion animations
- [ ] Wedding-themed design

**Files to create/modify**:
- `src/app/page.tsx` (complete redesign)
- `src/components/home/HeroSection.tsx`
- `src/components/home/FeaturedServices.tsx`
- `src/components/home/Categories.tsx`
- `src/components/home/WhyChooseUs.tsx`

**Estimated Time**: 4-6 hours

---

#### 1.2 Payment System (Stripe) ⏳
**Status**: Not started
**Requirements**:
- [ ] Stripe Checkout integration
- [ ] Create checkout session API
- [ ] Webhook endpoint for payment verification
- [ ] Transactions collection
- [ ] Payment success/cancel pages
- [ ] Update vendor subscription after verified payment
- [ ] Prevent manual subscription changes

**Backend Files**:
- `src/routes/stripe.js` (new)
- `src/routes/vendorSubscription.js` (new)
- `src/db/collections.js` (add transactions)
- `src/middleware/stripeWebhook.js` (new)

**Frontend Files**:
- `src/app/vendor/subscription/page.tsx` (add upgrade button)
- `src/app/payment/success/page.tsx` (new)
- `src/app/payment/cancel/page.tsx` (new)
- `src/lib/stripe.ts` (new client)

**Environment Variables**:
- `STRIPE_SECRET_KEY` (backend)
- `STRIPE_WEBHOOK_SECRET` (backend)
- `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` (frontend)

**Estimated Time**: 6-8 hours

---

#### 1.3 Service Limit Enforcement ⏳
**Status**: Backend logic exists, frontend needs update
**Requirements**:
- [ ] Show current service count vs limit
- [ ] Block free vendors from publishing more than 3 active services
- [ ] Show upgrade prompt when limit reached
- [ ] Display subscription status on vendor dashboard

**Files to modify**:
- `src/app/vendor/add-service/page.tsx`
- `src/app/vendor/my-services/page.tsx`
- `src/app/vendor/dashboard/page.tsx`
- Backend: Already implemented in `src/utils/services.js`

**Estimated Time**: 2-3 hours

---

#### 1.4 User Blocking System ⏳
**Status**: Not started
**Requirements**:
- [ ] Admin can block/unblock users
- [ ] Blocked users cannot access protected features
- [ ] Check blocked status in authentication middleware
- [ ] Show blocked status in admin user list
- [ ] Prevent blocked users from logging in

**Backend Files**:
- `src/middleware/authenticate.js` (add blocked check)
- `src/routes/adminUsers.js` (add block/unblock endpoints)

**Frontend Files**:
- `src/app/dashboard/users/page.tsx` (add block/unblock buttons)

**Database**:
- `users.blocked` field (already exists in Better Auth schema)

**Estimated Time**: 3-4 hours

---

#### 1.5 Image Upload (ImgBB) ⏳
**Status**: Backend has ImgBB utils, frontend uses data URLs
**Requirements**:
- [ ] Replace data URL uploads with ImgBB API
- [ ] Profile image upload
- [ ] Service images upload (multiple)
- [ ] Image validation (size, type)
- [ ] Error handling for failed uploads

**Files to modify**:
- `src/lib/avatar.ts` (switch to ImgBB)
- `src/lib/images.ts` (switch to ImgBB)
- `src/app/vendor/add-service/page.tsx` (use file upload)
- `src/components/ProfileSettingsForm.tsx` (use file upload)

**Backend**:
- Already has `src/utils/imgbb.js`
- Already has `src/middleware/upload.js` (multer)
- Already has `src/routes/serviceImages.js`

**Estimated Time**: 4-5 hours

---

### Priority 2: Dashboard Enhancements

#### 2.1 Vendor Dashboard Stats ⏳
**Status**: Basic layout exists, needs real stats
**Requirements**:
- [ ] Total services count
- [ ] Active services count
- [ ] Pending approval count
- [ ] Total booking requests
- [ ] Pending bookings
- [ ] Accepted bookings
- [ ] Current subscription plan
- [ ] Service limit indicator

**Files to modify**:
- `src/app/vendor/dashboard/page.tsx`
- Backend: Create `/api/vendor/stats` endpoint

**Estimated Time**: 2-3 hours

---

#### 2.2 Customer Dashboard Stats ⏳
**Status**: Basic layout exists, needs real stats
**Requirements**:
- [ ] Total bookings
- [ ] Pending bookings
- [ ] Accepted bookings
- [ ] Rejected bookings
- [ ] Cancelled bookings

**Files to modify**:
- `src/app/dashboard/page.tsx`
- Backend: Create `/api/customer/stats` endpoint

**Estimated Time**: 2 hours

---

#### 2.3 Admin Dashboard Stats ⏳
**Status**: Has `/api/dashboard/stats` but unauthenticated (security issue)
**Requirements**:
- [ ] Total users
- [ ] Total vendors
- [ ] Total customers
- [ ] Total services
- [ ] Pending services
- [ ] Total transactions
- [ ] Add authentication check

**Files to modify**:
- Backend: `src/routes/adminStats.js` (create new, replace dashboard stats)
- Frontend: `src/app/dashboard/page.tsx` (admin view)

**Estimated Time**: 2-3 hours

---

#### 2.4 Admin Transactions Page ⏳
**Status**: Not started
**Requirements**:
- [ ] List all payment transactions
- [ ] Show vendor info, plan, amount, status, date
- [ ] Search and filter transactions
- [ ] Export capability (optional)
- [ ] Read-only (admin cannot modify)

**Files to create**:
- Backend: `src/routes/adminTransactions.js`
- Frontend: `src/app/dashboard/transactions/page.tsx` (exists but needs backend integration)

**Estimated Time**: 3-4 hours

---

### Priority 3: Advanced Features

#### 3.1 Advanced Search & Sorting ⏳
**Status**: Basic search exists, needs enhancement
**Requirements**:
- [ ] Search by name, category, location, vendor
- [ ] Location-based filtering
- [ ] Price range filtering
- [ ] Sort by price (asc/desc)
- [ ] Sort by date (newest first)
- [ ] Combined filters

**Files to modify**:
- Backend: `src/routes/publicServices.js` (already has most of this)
- Frontend: `src/app/services/page.tsx` (add location, price filters)

**Estimated Time**: 3-4 hours

---

#### 3.2 Toast Notifications ⏳
**Status**: Not implemented
**Requirements**:
- [ ] Install toast library (react-hot-toast or sonner)
- [ ] Success notifications
- [ ] Error notifications
- [ ] Info notifications
- [ ] Replace alert() calls

**Files to modify**:
- All form submission pages
- All API call handlers

**Estimated Time**: 2-3 hours

---

#### 3.3 Loading States ⏳
**Status**: Some exist, needs consistency
**Requirements**:
- [ ] Page-level loading
- [ ] Form submission loading
- [ ] Button loading states
- [ ] Skeleton loaders for cards
- [ ] Spinner for API calls

**Files to modify**:
- All pages with data fetching
- All forms

**Estimated Time**: 3-4 hours

---

#### 3.4 Empty States ⏳
**Status**: Some exist, needs consistency
**Requirements**:
- [ ] No services found
- [ ] No bookings yet
- [ ] No users found
- [ ] Empty search results
- [ ] Meaningful messages and CTAs

**Files to modify**:
- All list pages

**Estimated Time**: 2 hours

---

### Priority 4: Profile & Settings

#### 4.1 Profile Image Upload ⏳
**Status**: Uses data URLs, needs ImgBB
**Requirements**:
- [ ] File upload input
- [ ] Image preview
- [ ] Upload to ImgBB
- [ ] Update user profile with URL
- [ ] Handle errors

**Files to modify**:
- `src/components/ProfileSettingsForm.tsx`
- `src/app/profile/settings/page.tsx`
- `src/app/vendor/profile/settings/page.tsx`

**Estimated Time**: 2-3 hours

---

#### 4.2 Multiple Service Images ⏳
**Status**: Backend supports, frontend needs update
**Requirements**:
- [ ] Multiple file upload
- [ ] Image preview grid
- [ ] Upload all to ImgBB
- [ ] Store array of URLs
- [ ] Image gallery on service detail

**Files to modify**:
- `src/app/vendor/add-service/page.tsx`
- `src/app/services/[id]/page.tsx` (image gallery)

**Estimated Time**: 4-5 hours

---

### Priority 5: Security & Validation

#### 5.1 Blocked User Access Prevention ⏳
**Status**: Not implemented
**Requirements**:
- [ ] Check blocked status in auth middleware
- [ ] Reject blocked users at API level
- [ ] Show "Account blocked" message
- [ ] Prevent login for blocked users

**Files to modify**:
- Backend: `src/middleware/authenticate.js`
- Frontend: Login page error handling

**Estimated Time**: 2 hours

---

#### 5.2 Resource Ownership Verification ⏳
**Status**: Partially implemented
**Requirements**:
- [ ] Vendors can only edit their own services
- [ ] Vendors can only manage their own bookings
- [ ] Customers can only cancel their own bookings
- [ ] Proper 403 responses

**Files to check**:
- Backend: All vendor and customer routes

**Estimated Time**: 2-3 hours

---

### Priority 6: UI/UX Polish

#### 6.1 Framer Motion Animations ⏳
**Status**: Not implemented
**Requirements**:
- [ ] Install framer-motion
- [ ] Animate homepage sections
- [ ] Smooth page transitions
- [ ] Card hover animations
- [ ] Modal animations

**Estimated Time**: 4-5 hours

---

#### 6.2 Responsive Design Review ⏳
**Status**: Basic responsiveness exists
**Requirements**:
- [ ] Test all pages on mobile
- [ ] Test all pages on tablet
- [ ] Fix any layout issues
- [ ] Ensure touch-friendly buttons

**Estimated Time**: 4-6 hours

---

#### 6.3 Professional Wedding Theme ⏳
**Status**: Basic theme exists
**Requirements**:
- [ ] Wedding color palette
- [ ] Elegant typography
- [ ] Romantic imagery
- [ ] Consistent spacing
- [ ] Wedding-themed icons

**Estimated Time**: 3-4 hours

---

## Total Estimated Time: 70-95 hours

---

## Implementation Order

### Week 1: Core Features
1. Homepage redesign (6 hours)
2. Payment system (8 hours)
3. User blocking (4 hours)
4. Service limits (3 hours)
5. Dashboard stats (7 hours)

**Total: 28 hours**

---

### Week 2: Advanced Features
6. ImgBB image upload (5 hours)
7. Advanced search (4 hours)
8. Admin transactions (4 hours)
9. Toast notifications (3 hours)
10. Loading states (4 hours)

**Total: 20 hours**

---

### Week 3: Polish & Security
11. Multiple service images (5 hours)
12. Profile image upload (3 hours)
13. Security hardening (4 hours)
14. Framer Motion animations (5 hours)
15. Responsive design review (6 hours)

**Total: 23 hours**

---

### Week 4: Testing & Deployment
16. Complete testing
17. Bug fixes
18. Deployment setup
19. Documentation
20. Final review

**Total: 24 hours**

---

## Git Commit Strategy

### Frontend Commits (Target: 20+)
- ✅ Initial setup
- ✅ Auth integration
- ✅ Services page
- ✅ Dashboard structure
- ✅ Backend API integration
- 🔄 Homepage banner section
- 🔄 Featured services component
- 🔄 Categories section
- 🔄 Why choose us section
- 🔄 Payment success page
- 🔄 Payment cancel page
- 🔄 Stripe checkout integration
- 🔄 Service limit enforcement
- 🔄 Vendor dashboard stats
- 🔄 Customer dashboard stats
- 🔄 Admin transactions page
- 🔄 Toast notifications
- 🔄 Loading states
- 🔄 ImgBB image upload
- 🔄 Framer Motion animations
- 🔄 Responsive design fixes
- 🔄 Multiple service images
- 🔄 Advanced search filters
- 🔄 Empty state components
- 🔄 UI polish and theming

### Backend Commits (Target: 12+)
- ✅ Initial setup
- ✅ Auth middleware
- ✅ Services routes
- ✅ Bookings routes
- ✅ Admin routes
- 🔄 Transactions collection
- 🔄 Stripe webhook handler
- 🔄 Subscription routes
- 🔄 Block/unblock users
- 🔄 Admin stats endpoint
- 🔄 Vendor stats endpoint
- 🔄 Customer stats endpoint
- 🔄 Security hardening
- 🔄 Error handling improvements
- 🔄 Validation enhancements

---

## Notes

- Admin credentials set: `admin@wedplan.com` / `Admin@123`
- MongoDB database: `mywedding`
- Backend port: 8000
- Frontend port: 3000
- All sensitive data in environment variables
- Never push .env files to GitHub
