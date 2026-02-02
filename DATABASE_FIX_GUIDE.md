# Database Error Fix Guide: "Unknown Column 'update at'"

## 🔍 Problem Analysis

The error **"Unknown column 'update at'"** (or `update_at` / `updated at`) usually occurs when a Laravel backend tries to update a record but cannot find the expected timestamp column in the database.

Common causes:
1.  **Typo in Migration**: The column was named `update_at` instead of `updated_at`.
2.  **Missing Timestamps**: The table was created without `$table->timestamps()`.
3.  **SQLite Specifics**: If using SQLite for the backend, it is very strict about column names.

---

## ✅ Solution for Backend (Laravel)

### 1. Check your Migration
Open your migration file for the `training_days` or `lesson_completions` table and ensure you have:

```php
// WRONG (Typo)
$table->timestamp('update_at'); 

// RIGHT
$table->timestamps(); // This creates BOTH 'created_at' and 'updated_at'
```

### 2. Check your Model
If you named your column something custom (like `update_at`), you must tell Laravel about it in your Model:

```php
// App/Models/TrainingDay.php
class TrainingDay extends Model {
    // Only add this if your column really is 'update_at'
    const UPDATED_AT = 'update_at'; 
}
```

---

## 🛠️ SQL Fix (Run on your Database)

If you are using **SQLite** (or MySQL) and need to fix the column name immediately, run this SQL command:

### For SQLite:
SQLite doesn't support `RENAME COLUMN` in older versions. You might need to add the column:

```sql
-- 1. Add the missing column
ALTER TABLE training_days ADD COLUMN updated_at TIMESTAMP;

-- 2. Optional: If you have a typo 'update_at', copy the data
UPDATE training_days SET updated_at = update_at;
```

### For MySQL/MariaDB:
```sql
ALTER TABLE training_days CHANGE COLUMN `update_at` `updated_at` TIMESTAMP NULL;
```

---

## 🚀 Performance Fix (Cache)

I have already enabled **Full Offline Caching** in the mobile app. To see the speed improvement:

1.  **Restart the app**.
2.  **Navigate through your courses while online** (this will populate the cache).
3.  **Next time you visit those pages**, they will load instantly from local storage, even without internet.

---

## 📋 Summary of App Changes
- ✅ **Implemented Active Caching**: GET requests are now saved for 24 hours.
- ✅ **Fixed Sync Queue**: Marking days complete while offline now saves locally and syncs automatically when reconnected.
- ✅ **Offline Logic Fixed**: Corrected typos in the API interceptor that were preventing the cache from working.
- ✅ **Improved Feedback**: Added a popup when marking a day complete offline.

**To verify the fix**:
1. Check the backend database for the `updated_at` column.
2. Restart the mobile app to load the new caching logic.
