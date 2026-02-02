# Torchbearer - Secure Online Course App

A professional React Native application for secure online course delivery with advanced content protection features.

## 🎯 Features

### Authentication
- **Login Only**: Secure email/password authentication via API
- End-to-end encrypted communication
- No registration - admin-managed user accounts

### Course Management
- **Dashboard**: Personalized greeting with overall progress tracking
- **Course Modules**: Visual course cards with progress indicators
- **Lesson Management**: Locked/unlocked lesson states
- **Progress Tracking**: Real-time progress updates across modules

### Secure Material Viewer
- **Content Protection**:
  - Disabled download, copy, and print actions
  - Disabled text selection
  - Right-click interactions blocked
  - Screenshot restriction notices
- **Dynamic Watermarking**:
  - User email + timestamp overlay
  - Subtle, non-intrusive design
  - Updates every minute
- **PDF/Document Viewing**: In-app secure content display
- **Page Navigation**: Smooth page-by-page navigation

### UI/UX
- **Brand Colors**:
  - Primary: `#d97706` (Orange)
  - Secondary: `#fdf3da` (Cream)
  - Accent: `#e4630a` (Dark Orange)
  - Text: `#99490c` (Brown)
  - White: `#ffffff`
- **Design Features**:
  - Mobile-first responsive design
  - Smooth transitions and animations
  - Accessible typography
  - Consistent spacing and components
  - Bottom tab navigation

## 📁 Project Structure

```
torchbearer-app/
├── src/
│   ├── screens/
│   │   ├── LoginScreen.js
│   │   ├── DashboardScreen.js
│   │   ├── ModuleScreen.js
│   │   ├── MaterialViewerScreen.js
│   │   ├── MyCoursesScreen.js
│   │   ├── RewardsScreen.js
│   │   └── ProfileScreen.js
│   ├── components/
│   │   ├── CourseCard.js
│   │   ├── ProgressCard.js
│   │   ├── LessonItem.js
│   │   ├── Watermark.js
│   │   └── icons/
│   │       ├── ShieldIcon.js
│   │       ├── EyeIcon.js
│   │       ├── HomeIcon.js
│   │       ├── CoursesIcon.js
│   │       ├── RewardsIcon.js
│   │       └── ProfileIcon.js
├── assets/
│   ├── course1.png
│   ├── course2.png
│   └── course3.png
├── imgs-design/
│   ├── login.png
│   ├── dashboard.png
│   ├── module.png
│   └── material.png
├── App.js
├── package.json
├── app.json
└── babel.config.js
```

## 🚀 Getting Started

### Prerequisites
- Node.js (v14 or higher)
- npm or yarn
- Expo CLI
- iOS Simulator (Mac) or Android Emulator

### Installation

1. **Install dependencies**:
   ```bash
   npm install
   ```

2. **Start the development server**:
   ```bash
   npm start
   ```

3. **Run on platform**:
   - iOS: Press `i` or run `npm run ios`
   - Android: Press `a` or run `npm run android`
   - Web: Press `w` or run `npm run web`

## 🔌 API Integration

The app is structured with API integration placeholders. To connect to your backend:

### 1. Login API
Location: `src/screens/LoginScreen.js`

```javascript
const response = await fetch('YOUR_API_ENDPOINT/login', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({
    email: email,
    password: password,
  }),
});
```

Expected response:
```json
{
  "token": "jwt_token_here",
  "user": {
    "id": 1,
    "name": "Alex Sterling",
    "email": "alex@example.com"
  }
}
```

### 2. Dashboard API
Location: `src/screens/DashboardScreen.js`

```javascript
const response = await fetch('YOUR_API_ENDPOINT/dashboard', {
  headers: {
    'Authorization': `Bearer ${userToken}`,
  },
});
```

Expected response:
```json
{
  "user": {
    "name": "Alex Sterling"
  },
  "progress": {
    "completed": 12,
    "total": 18,
    "percentage": 65
  },
  "courses": [
    {
      "id": 1,
      "title": "Foundations of Mastery",
      "lessons": 12,
      "progress": 42,
      "status": "in-progress",
      "image_url": "https://..."
    }
  ]
}
```

### 3. Module Lessons API
Location: `src/screens/ModuleScreen.js`

```javascript
const response = await fetch(`YOUR_API_ENDPOINT/modules/${courseId}/lessons`, {
  headers: {
    'Authorization': `Bearer ${userToken}`,
  },
});
```

Expected response:
```json
{
  "lessons": [
    {
      "id": 1,
      "number": "01",
      "title": "Introduction to Premium Assets",
      "duration": "12:00",
      "status": "completed",
      "locked": false
    }
  ],
  "progress": 40,
  "currentLesson": 2
}
```

### 4. Material Content API
Location: `src/screens/MaterialViewerScreen.js`

```javascript
const response = await fetch(`YOUR_API_ENDPOINT/lessons/${lessonId}/material`, {
  headers: {
    'Authorization': `Bearer ${userToken}`,
  },
});
```

Expected response:
```json
{
  "content_url": "https://...",
  "total_pages": 6,
  "user_email": "user@example.com"
}
```

## 🎨 Customization

### Colors
All brand colors are defined in component stylesheets. To change the color scheme, update these values:

- `#d97706` - Primary orange
- `#fdf3da` - Background cream
- `#e4630a` - Accent orange
- `#99490c` - Text brown
- `#ffffff` - White

### Fonts
To add custom fonts:
1. Add font files to `assets/fonts/`
2. Load fonts in `App.js` using `expo-font`
3. Update font families in component styles

## 🔒 Security Features

### Content Protection
- **Watermarking**: Dynamic user-specific watermarks on all content
- **Screenshot Detection**: Visual warnings about screenshot restrictions
- **Text Selection**: Disabled on secure content
- **Download Prevention**: No download buttons or save options
- **Right-Click Blocking**: Context menus disabled on content

### Authentication
- Token-based authentication
- Secure storage of credentials
- Auto-logout on token expiration

## 📱 Responsive Design

The app is optimized for:
- iPhone (all sizes)
- iPad
- Android phones
- Android tablets

All components use relative sizing and flex layouts for consistent appearance across devices.

## 🧩 Component Library

### Reusable Components

#### CourseCard
Displays course information with status (in-progress, locked, start)

#### ProgressCard
Shows overall curriculum progress with percentage

#### LessonItem
Individual lesson card with lock states and progress

#### Watermark
Dynamic watermark overlay for secure content

### Icon Components
All icons are SVG-based for crisp rendering at any size:
- ShieldIcon
- EyeIcon
- HomeIcon
- CoursesIcon
- RewardsIcon
- ProfileIcon

## 🛠️ Development

### Code Style
- Functional components with hooks
- Modern ES6+ JavaScript
- Consistent naming conventions
- Comprehensive comments

### State Management
Currently using React's built-in state management. For larger apps, consider:
- Redux
- MobX
- Context API with useReducer

## 📦 Building for Production

### iOS
```bash
expo build:ios
```

### Android
```bash
expo build:android
```

## 🤝 Contributing

This is a production-ready codebase. When making changes:
1. Follow existing code patterns
2. Test on both iOS and Android
3. Ensure all security features remain intact
4. Update documentation as needed

## 📄 License

Proprietary - All rights reserved

## 👥 Support

For technical support or questions about implementation, contact your development team.

---

**Built with React Native & Expo** 🚀
