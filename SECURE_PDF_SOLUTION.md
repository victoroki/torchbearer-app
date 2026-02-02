# Secure PDF Viewing Solution

## 🎯 Problem Summary
The app is triggering downloads instead of displaying PDFs securely, and `localhost` URLs cannot be accessed by external viewers like Google Docs.

## 🔧 Complete Solution

### **Option 1: For Local Development (Immediate Fix)**

Since Google Docs Viewer cannot access `localhost`, you have two choices:

#### A. Use Ngrok (Recommended for Testing)
1. Install Ngrok: `npm install -g ngrok`
2. Run your Laravel backend: `php artisan serve`
3. In a new terminal: `ngrok http 8000`
4. Copy the HTTPS URL (e.g., `https://abc123.ngrok.io`)
5. Update your API base URL temporarily to use this

#### B. Use a Base64 Embedded PDF (Development Only)
- Fetch the PDF as base64 and embed it directly
- **Not recommended for production** (large file sizes, memory issues)

### **Option 2: For Production (Recommended)**

#### Backend Changes Required:

1. **Implement Signed URLs (Laravel)**
```php
// In your TrainingDayController or MaterialController
use Illuminate\Support\Facades\Storage;

public function getMaterials($dayId)
{
    $materials = TrainingDayMaterial::where('training_day_id', $dayId)->get();
    
    $materials->transform(function ($material) {
        // Generate a temporary signed URL (valid for 1 hour)
        $material->file_url = Storage::temporaryUrl(
            $material->file_path,
            now()->addHour(),
            ['ResponseContentDisposition' => 'inline']
        );
        return $material;
    });

    return response()->json([
        'success' => true,
        'data' => $materials,
        'message' => 'Day Materials retrieved successfully'
    ]);
}
```

2. **Add Authentication Middleware to File Access**
```php
// routes/api.php
Route::middleware(['auth:sanctum'])->group(function () {
    Route::get('/secure-file/{path}', [FileController::class, 'serveSecureFile'])
        ->where('path', '.*');
});

// FileController.php
public function serveSecureFile(Request $request, $path)
{
    // Verify user has access to this resource
    $user = $request->user();
    
    if (!$this->userHasAccessToFile($user, $path)) {
        abort(403, 'Unauthorized access to this resource');
    }

    $filePath = storage_path('app/private/' . $path);
    
    if (!file_exists($filePath)) {
        abort(404);
    }

    return response()->file($filePath, [
        'Content-Type' => 'application/pdf',
        'Content-Disposition' => 'inline; filename="' . basename($path) . '"',
        'X-Content-Type-Options' => 'nosniff',
    ]);
}
```

3. **Store Files in Private Storage**
```php
// Move files from public/storage to storage/app/private
// Update your upload logic:
$path = $request->file('material')->store('training_materials', 'private');
```

#### Frontend Implementation:

The current implementation already includes:
- ✅ Screenshot prevention (`expo-screen-capture`)
- ✅ Download blocking via WebView controls
- ✅ UI hardening (hiding download/print buttons)
- ✅ Watermarking

**What needs adjustment for localhost:**

Since you're in development, the issue is that Google Docs Viewer cannot reach `localhost`. The app is correctly trying to prevent direct downloads, but the WebView can't render the PDF.

### **Option 3: Alternative PDF Viewer (No External Dependencies)**

Use `react-native-pdf` with a custom development build:

```bash
# This requires ejecting from Expo Go
npx expo prebuild
npx expo run:android
```

Then update MaterialViewerScreen to use the native PDF viewer instead of WebView.

## 🛡️ Security Checklist

### Backend:
- [ ] Files stored in private storage (not publicly accessible)
- [ ] Signed URLs with expiration (1-2 hours max)
- [ ] Authentication middleware on file routes
- [ ] User permission checks before serving files
- [ ] Rate limiting on file access endpoints
- [ ] Logging of file access for audit trails

### Frontend:
- [x] Screenshot prevention enabled
- [x] Screen recording blocked
- [x] Download buttons hidden via JavaScript injection
- [x] WebView navigation restricted
- [x] User-specific watermarks
- [ ] Token-based authentication for file requests
- [ ] Automatic logout on token expiration

## 🚀 Immediate Action Plan

### For Development (Right Now):

1. **Use Ngrok to make your backend publicly accessible:**
   ```bash
   # Terminal 1
   php artisan serve
   
   # Terminal 2
   ngrok http 8000
   ```

2. **Update your API base URL:**
   ```javascript
   // src/services/api.js
   const API_BASE_URL = 'https://YOUR-NGROK-URL.ngrok.io';
   ```

3. **Test the PDF viewing** - It should now work because Google Docs can access the ngrok URL

### For Production:

1. Deploy your backend to a public server (not localhost)
2. Implement signed URLs (see backend code above)
3. Move files to private storage
4. Add authentication middleware
5. Update your mobile app to use the production URL

## 📝 Why This Happens

1. **Google Docs Viewer Limitation**: It's a Google service that fetches the PDF from your URL. It cannot access `localhost` because that's only accessible from your computer.

2. **WebView Download Trigger**: When a WebView encounters a direct PDF link it cannot render, Android's default behavior is to trigger the Download Manager.

3. **Security Trade-off**: Using Google Docs Viewer is convenient but means Google's servers will access your PDF. For truly sensitive content, you need:
   - A native PDF renderer (requires custom development build)
   - Or a backend that serves PDFs with authentication headers (which Google Docs can't use)

## 🎯 Recommended Production Architecture

```
Mobile App (React Native)
    ↓ (Authenticated Request with Bearer Token)
Your Backend API
    ↓ (Validates token, checks permissions)
Signed URL Generator
    ↓ (Returns temporary URL valid for 1 hour)
Mobile App Receives Signed URL
    ↓ (Loads in WebView with Google Docs Viewer)
Google Docs Viewer
    ↓ (Fetches PDF using signed URL)
Your Storage (S3/CloudFront/Local)
    ↓ (Serves PDF if signature is valid)
PDF Displayed in App
```

This ensures:
- Users must be authenticated to get the URL
- URLs expire after a short time
- Even if someone copies the URL, it stops working after expiration
- Screenshots and downloads are still blocked in the app
