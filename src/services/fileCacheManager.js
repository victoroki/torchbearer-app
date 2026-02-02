import * as FileSystem from 'expo-file-system/legacy';

const CACHE_DIR = `${FileSystem.documentDirectory}cached_materials/`;

/**
 * Manages local caching of training materials
 */
export const fileCacheManager = {
    /**
     * Ensure the cache directory exists
     */
    async init() {
        try {
            const info = await FileSystem.getInfoAsync(CACHE_DIR);
            if (!info.exists) {
                await FileSystem.makeDirectoryAsync(CACHE_DIR, { intermediates: true });
                console.log('📁 Cache directory created');
            }
        } catch (error) {
            console.error('Failed to init fileCacheManager:', error);
        }
    },

    /**
     * Get local URI for a remote URL if it exists in cache
     */
    async getLocalUri(url) {
        if (!url) return null;

        // Generate a filename based on the URL
        const filename = this.getFilenameFromUrl(url);
        const localUri = `${CACHE_DIR}${filename}`;

        try {
            const info = await FileSystem.getInfoAsync(localUri);
            if (info.exists) {
                return localUri;
            }
        } catch (error) {
            console.error('Error checking cache:', error);
        }
        return null;
    },

    /**
     * Download a file and store it in cache
     */
    async downloadAndCache(url, onProgress) {
        if (!url) return null;

        await this.init(); // Ensure dir exists

        const filename = this.getFilenameFromUrl(url);
        const localUri = `${CACHE_DIR}${filename}`;

        const callback = (downloadProgress) => {
            if (onProgress) {
                const progress = downloadProgress.totalBytesWritten / downloadProgress.totalBytesExpectedToWrite;
                onProgress(progress);
            }
        };

        const downloadResumable = FileSystem.createDownloadResumable(
            url,
            localUri,
            {},
            callback
        );

        try {
            console.log(`📥 Downloading ${url} to ${localUri}...`);
            const result = await downloadResumable.downloadAsync();
            if (result) {
                console.log('✅ Download complete:', result.uri);
                return result.uri;
            }
        } catch (error) {
            console.error('Download failed:', error);
        }
        return null;
    },

    /**
     * Delete a specific file from cache
     */
    async removeFromCache(url) {
        const filename = this.getFilenameFromUrl(url);
        const localUri = `${CACHE_DIR}${filename}`;
        try {
            await FileSystem.deleteAsync(localUri, { idempotent: true });
        } catch (error) {
            console.error('Failed to remove from cache:', error);
        }
    },

    /**
     * Clear all cached materials
     */
    async clearAll() {
        try {
            await FileSystem.deleteAsync(CACHE_DIR, { idempotent: true });
            await this.init();
        } catch (error) {
            console.error('Failed to clear cache:', error);
        }
    },

    /**
     * Get a safe filename from URL
     */
    getFilenameFromUrl(url) {
        // Remove protocol and special characters to create a safe filename
        // or just use the last part of the URL if it's unique enough
        const parts = url.split('/');
        let filename = parts[parts.length - 1];

        // If there are query params, strip them
        filename = filename.split('?')[0];

        // If filename is too generic or empty, use a hash of the URL
        if (!filename || filename.length < 5) {
            filename = `file_${Math.abs(this.hashCode(url))}`;
        }

        return filename;
    },

    /**
     * Simple hash function for URLs
     */
    hashCode(str) {
        let hash = 0;
        for (let i = 0; i < str.length; i++) {
            const char = str.charCodeAt(i);
            hash = ((hash << 5) - hash) + char;
            hash |= 0; // Convert to 32bit integer
        }
        return hash;
    }
};
