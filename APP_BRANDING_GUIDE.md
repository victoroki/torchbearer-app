# App Branding Configuration

## ✅ Changes Made

I've successfully configured your Torchbearer app with custom branding using your logo images.

---

## 🎨 What Was Updated

### 1. **Splash Screen (Loading Screen)**
- **Image**: `torchbearer-white-bg.png`
- **Background Color**: `#99490c` (Torchbearer brown)
- **Resize Mode**: `contain` (logo maintains aspect ratio)

**When you see it**: Every time the app launches

---

### 2. **App Icon**
- **iOS Icon**: `torchbearer-dark-bg.png`
- **Android Icon**: `torchbearer-dark-bg.png` (adaptive icon)
- **Android Background**: `#fdf3da` (cream color)
- **Web Favicon**: `torchbearer-dark-bg.png`

**Where you see it**: Home screen, app drawer, browser tab

---

## 📋 Updated Configuration

### app.json Changes

```json
{
  "expo": {
    "icon": "./assets/torchbearer-dark-bg.png",        // ← App icon
    "splash": {
      "image": "./assets/torchbearer-white-bg.png",    // ← Splash screen
      "backgroundColor": "#99490c"                      // ← Brown background
    },
    "android": {
      "adaptiveIcon": {
        "foregroundImage": "./assets/torchbearer-dark-bg.png",  // ← Android icon
        "backgroundColor": "#fdf3da"                             // ← Cream background
      }
    },
    "web": {
      "favicon": "./assets/torchbearer-dark-bg.png"    // ← Web icon
    }
  }
}
```

---

## 🚀 How to Test

### Test Splash Screen

1. **Clear the app cache and restart**:
   ```bash
   npx expo start -c
   ```

2. **Run on your device**:
   ```bash
   # For Android
   npx expo start --android
   
   # For iOS
   npx expo start --ios
   ```

3. **What you should see**:
   - White Torchbearer logo on brown background
   - Logo centered on screen
   - Appears for 2-3 seconds while app loads

---

### Test App Icon

#### For Development (Expo Go)
The icon won't change in Expo Go app. You'll see the default Expo icon.

#### For Production Build
To see the custom icon, you need to create a build:

```bash
# For Android
eas build --platform android --profile preview

# For iOS
eas build --platform ios --profile preview
```

Or create a development build:
```bash
npx expo run:android
# or
npx expo run:ios
```

---

## 🎨 Design Specifications

### Splash Screen
- **Image**: torchbearer-white-bg.png (1358 KB)
- **Background**: #99490c (Torchbearer brown)
- **Display**: Logo on colored background
- **Duration**: ~2-3 seconds

### App Icon
- **Image**: torchbearer-dark-bg.png (1688 KB)
- **Recommended Size**: 1024x1024px
- **Format**: PNG with transparency
- **Platforms**: iOS, Android, Web

---

## 📱 Platform-Specific Behavior

### iOS
- **Icon**: Square with rounded corners (iOS applies automatically)
- **Splash**: Full screen with logo centered

### Android
- **Icon**: Adaptive icon (can be circular, square, or squircle based on device)
- **Foreground**: Your logo
- **Background**: Cream color (#fdf3da)
- **Splash**: Full screen with logo centered

### Web
- **Favicon**: Shows in browser tab
- **Splash**: Shows during initial load

---

## 🔧 Customization Options

### Change Splash Background Color

Edit `app.json`:
```json
"splash": {
  "backgroundColor": "#99490c"  // Change this color
}
```

**Color suggestions**:
- `#99490c` - Current brown
- `#fdf3da` - Cream (matches app background)
- `#ffffff` - White
- `#1a1a1a` - Dark

---

### Change Splash Resize Mode

```json
"splash": {
  "resizeMode": "contain"  // Options: contain, cover, native
}
```

**Options**:
- `contain` - Logo fits within screen, maintains aspect ratio (recommended)
- `cover` - Logo fills entire screen, may crop
- `native` - Uses native splash screen (Android only)

---

### Change Android Adaptive Icon Background

```json
"android": {
  "adaptiveIcon": {
    "backgroundColor": "#fdf3da"  // Change this color
  }
}
```

---

## 🎯 Best Practices

### Image Requirements

#### App Icon
- ✅ **Size**: 1024x1024px minimum
- ✅ **Format**: PNG
- ✅ **Transparency**: Supported
- ✅ **Safe Area**: Keep important content in center 80%

#### Splash Screen
- ✅ **Size**: 1284x2778px (iPhone 14 Pro Max) recommended
- ✅ **Format**: PNG
- ✅ **Aspect Ratio**: Logo should work on all screen sizes
- ✅ **File Size**: Keep under 2MB for faster loading

---

## 🐛 Troubleshooting

### Issue: Splash screen not updating

**Solution**:
1. Clear Expo cache:
   ```bash
   npx expo start -c
   ```
2. Delete app from device
3. Reinstall

---

### Issue: Icon not changing in Expo Go

**Expected Behavior**: Custom icons only show in standalone builds, not in Expo Go.

**Solution**: Create a development build:
```bash
npx expo run:android
# or
npx expo run:ios
```

---

### Issue: Splash screen shows for too long

**Solution**: This is normal during development. In production builds, it's optimized.

---

### Issue: Logo appears stretched or cropped

**Solution**: 
1. Check image dimensions (should be square for icon)
2. For splash, use `resizeMode: "contain"`
3. Ensure logo has padding/margins in the image itself

---

## 📊 File Sizes

Current asset sizes:
- `torchbearer-white-bg.png`: 1.36 MB
- `torchbearer-dark-bg.png`: 1.69 MB

**Recommendation**: These are quite large. Consider optimizing:

```bash
# Install image optimizer
npm install -g sharp-cli

# Optimize images (optional)
sharp -i assets/torchbearer-white-bg.png -o assets/torchbearer-white-optimized.png --quality 85
sharp -i assets/torchbearer-dark-bg.png -o assets/torchbearer-dark-optimized.png --quality 85
```

---

## 🎨 Color Palette Reference

Your app's color scheme:
- **Primary Brown**: `#99490c`
- **Accent Orange**: `#d97706`
- **Cream Background**: `#fdf3da`
- **Light Beige**: `#f4d4a8`
- **Dark Text**: `#1a1a1a`

---

## 📝 Next Steps

### Immediate
1. ✅ Test splash screen with `npx expo start -c`
2. ✅ Verify logo appears correctly
3. ✅ Check colors match brand

### Before Production
1. Create production build to test icon
2. Test on multiple devices (different screen sizes)
3. Optimize image sizes if needed
4. Test on both iOS and Android

### Optional Enhancements
1. Add animated splash screen (using Lottie)
2. Create different splash screens for light/dark mode
3. Add app loading progress indicator

---

## 📚 Resources

- [Expo App Icon Documentation](https://docs.expo.dev/develop/user-interface/app-icons/)
- [Expo Splash Screen Documentation](https://docs.expo.dev/develop/user-interface/splash-screen/)
- [Android Adaptive Icons Guide](https://developer.android.com/guide/practices/ui_guidelines/icon_design_adaptive)
- [iOS App Icon Guidelines](https://developer.apple.com/design/human-interface-guidelines/app-icons)

---

## ✅ Summary

Your Torchbearer app now has:
- ✅ Custom splash screen with white logo on brown background
- ✅ Custom app icon with dark logo
- ✅ Consistent branding across iOS, Android, and Web
- ✅ Professional appearance

**To see changes**: Run `npx expo start -c` and launch the app!

---

**Last Updated**: February 2, 2026  
**Version**: 1.0
