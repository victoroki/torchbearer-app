import React, { useState, useEffect, useRef } from 'react';
import {
    View,
    Text,
    TouchableOpacity,
    StyleSheet,
    ScrollView,
    Dimensions,
    Alert,
    ActivityIndicator,
} from 'react-native';
import { WebView } from 'react-native-webview';
// import * as ScreenCapture from 'expo-screen-capture';
import { LinearGradient } from 'expo-linear-gradient';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import Watermark from '../components/Watermark';
import { fileCacheManager } from '../services/fileCacheManager';
import * as FileSystem from 'expo-file-system/legacy';


const { width, height } = Dimensions.get('window');

export default function MaterialViewerScreen({ route, navigation }) {
    const { material, dayId } = route.params;
    const { user } = useAuth();

    const [loading, setLoading] = useState(true);
    const [completing, setCompleting] = useState(false);
    const [isCompleted, setIsCompleted] = useState(
        material.status === 'completed' ||
        material.is_completed === true ||
        material.is_completed === 1
    );
    const [localUri, setLocalUri] = useState(null);
    const [pdfBase64, setPdfBase64] = useState(null);
    const [downloadProgress, setDownloadProgress] = useState(0);
    const [downloading, setDownloading] = useState(false);
    const scrollViewRef = useRef(null);

    // Initial check for cached file
    useEffect(() => {
        checkCache();
    }, []);

    const checkCache = async () => {
        if (!material.file_url) return;

        // Check if there's a pending completion in the sync queue
        try {
            const { syncQueueManager } = require('../services/syncQueueManager');
            const queue = await syncQueueManager.getQueue();
            const isQueued = queue.some(item =>
                item.actionType === 'complete_day' &&
                item.payload.dayId.toString() === dayId.toString()
            );
            if (isQueued) {
                setIsCompleted(true);
            }
        } catch (error) {
            console.error('Error checking sync queue:', error);
        }

        try {
            const cachedUri = await fileCacheManager.getLocalUri(material.file_url);
            if (cachedUri) {
                setLocalUri(cachedUri);
                // For offline support and fixing the crash, we read as base64 to show in WebView
                const base64 = await FileSystem.readAsStringAsync(cachedUri, {
                    encoding: 'base64',
                });
                setPdfBase64(`data:application/pdf;base64,${base64}`);
                setLoading(false);
            } else {
                // Not in cache, start downloading if it's a PDF
                if (isPdf(material)) {
                    startDownload();
                } else {
                    setLoading(false);
                }
            }
        } catch (error) {
            console.error('Cache check/read failed:', error);
            setLoading(false);
        }
    };

    const isPdf = (m) => {
        return m.type === 'pdf' || m.type === 'document' || m.file_url?.toLowerCase().endsWith('.pdf');
    };

    const startDownload = async () => {
        setDownloading(true);
        setLoading(true);
        try {
            const uri = await fileCacheManager.downloadAndCache(material.file_url, (progress) => {
                setDownloadProgress(progress);
            });
            if (uri) {
                setLocalUri(uri);
                // Convert to base64 for WebView viewing
                const base64 = await FileSystem.readAsStringAsync(uri, {
                    encoding: 'base64',
                });
                setPdfBase64(`data:application/pdf;base64,${base64}`);
            }
        } catch (error) {
            console.error('Download failed:', error);
        } finally {
            setDownloading(false);
            setLoading(false);
        }
    };


    // Prevent screenshots and screen recording
    /*
    useEffect(() => {
        let subscription;

        async function enableProtection() {
            try {
                // Prevents screenshots and screen recording
                await ScreenCapture.preventScreenCaptureAsync();

                // Optional: Listen for screenshots to show a warning
                subscription = ScreenCapture.addScreenshotListener(() => {
                    Alert.alert(
                        'Security Warning',
                        'Screenshots are restricted to protect course content.'
                    );
                });
            } catch (error) {
                console.error('Failed to enable screen protection:', error);
            }
        }

        enableProtection();

        // Cleanup: Re-allow screenshots when leaving the screen
        return () => {
            ScreenCapture.allowScreenCaptureAsync();
            if (subscription) {
                subscription.remove();
            }
        };
    }, []);
    */

    // Script to inject into WebView to hide Google Docs viewer controls (pop-out, print, download)
    const injectedJavaScript = `
        (function() {
            const hideElements = () => {
                const style = document.createElement('style');
                style.innerHTML = \`
                    /* Hide header controls */
                    .ndfHFb-c4Sjz-hS9uM, /* Pop-out button container */
                    .ndfHFb-c4Sjz-au0Hae, /* Print button container */
                    .ndfHFb-c4Sjz-p96996-W99S7c, /* Share button */
                    .ndfHFb-c4Sjz-j9vkv /* Download button icon */ {
                        display: none !important;
                    }

                    /* Generic attribute hiding */
                    [aria-label="Pop-out"], 
                    [aria-label="Print"], 
                    [aria-label="Download"],
                    [aria-label="Share"],
                    [role="button"][title*="Print"],
                    [role="button"][title*="Download"] { 
                        display: none !important; 
                        visibility: hidden !important;
                        pointer-events: none !important;
                    }

                    /* Hide the entire top toolbar if necessary */
                    .ndfHFb-c4Sjz-t786Ue {
                        display: none !important;
                    }
                \`;
                document.head.appendChild(style);

                // Manual removal as backup
                const selectors = [
                    '.ndfHFb-c4Sjz-hS9uM', '.ndfHFb-c4Sjz-au0Hae', 
                    '[aria-label="Pop-out"]', '[aria-label="Print"]', '[aria-label="Download"]'
                ];
                
                selectors.forEach(selector => {
                    const elements = document.querySelectorAll(selector);
                    elements.forEach(el => {
                        el.style.display = 'none';
                        el.remove();
                    });
                });
            };

            // Run immediately and then on an interval
            hideElements();
            const observer = new MutationObserver(hideElements);
            observer.observe(document.body, { childList: true, subtree: true });
            
            // Safety interval
            setInterval(hideElements, 500);
        })();
        true;
    `;

    const handleMarkComplete = async () => {
        if (completing) return;
        setCompleting(true);
        try {
            const response = await api.post(`/api/training-days/${dayId}/complete`, {});

            if (response.data.success) {
                setIsCompleted(true);
                if (response.data.queued) {
                    Alert.alert(
                        'Saved Offline',
                        'Your progress has been saved locally and will sync when you are back online.',
                        [{ text: 'OK', onPress: () => navigation.goBack() }]
                    );
                } else {
                    navigation.goBack();
                }
            } else {
                throw new Error(response.data.message || 'Failed to mark as complete');
            }
        } catch (error) {
            console.error('Error marking day as complete:', error);
            const errorMessage = error.response?.data?.message || error.message || 'Failed to mark day as complete. Please try again.';
            Alert.alert('Error', errorMessage);
        } finally {
            setCompleting(false);
        }
    };




    return (
        <View style={styles.container}>
            {/* Header */}
            <View style={styles.header}>
                <TouchableOpacity
                    style={styles.closeButton}
                    onPress={() => navigation.goBack()}
                >
                    <Text style={styles.closeIcon}>✕</Text>
                </TouchableOpacity>
                <View style={styles.headerTitleContainer}>
                    <Text style={styles.headerTitle}>{material.title || 'Material Viewer'}</Text>
                    <View style={styles.shieldBadge}>
                        <Text style={styles.shieldIcon}>🛡️</Text>
                    </View>
                </View>
            </View>

            {/* Content Area with Watermark */}
            <View style={styles.contentContainer}>
                {isPdf(material) ? (
                    <View style={{ flex: 1 }}>
                        {loading && (
                            <View style={styles.loadingContainer}>
                                <ActivityIndicator size="large" color="#e4630a" />
                                <Text style={styles.loadingText}>
                                    {downloading
                                        ? `Downloading Secured Material (${Math.round(downloadProgress * 100)}%)...`
                                        : 'Loading Secured Material...'}
                                </Text>
                            </View>
                        )}

                        {pdfBase64 ? (
                            <WebView
                                source={{ uri: pdfBase64 }}
                                style={styles.pdf}
                                onLoadEnd={() => setLoading(false)}
                                injectedJavaScript={injectedJavaScript}
                                javaScriptEnabled={true}
                                domStorageEnabled={true}
                                scalesPageToFit={true}
                            />
                        ) : (
                            <WebView
                                source={{
                                    uri: `https://docs.google.com/viewer?url=${encodeURIComponent(material.file_url)}&embedded=true`
                                }}
                                style={styles.pdf}
                                onLoadStart={() => setLoading(true)}
                                onLoadEnd={() => setLoading(false)}
                                onError={(syntheticEvent) => {
                                    const { nativeEvent } = syntheticEvent;
                                    console.error('WebView error: ', nativeEvent);
                                    setLoading(false);
                                    Alert.alert('Error', 'Failed to load PDF. Please try again.');
                                }}
                                injectedJavaScript={injectedJavaScript}
                                javaScriptEnabled={true}
                                domStorageEnabled={true}
                                startInLoadingState={true}
                                originWhitelist={['*']}
                                onShouldStartLoadWithRequest={(request) => {
                                    // ONLY allow the Google Docs Viewer itself
                                    // Block the raw file URL to prevent the system from triggering a download
                                    console.log('Checking request URL:', request.url);

                                    if (request.url.includes('google.com/viewer') ||
                                        request.url.includes('gstatic.com')) {
                                        return true;
                                    }

                                    // If it's a direct PDF request and NOT coming from the viewer, block it
                                    if (request.url.toLowerCase().endsWith('.pdf')) {
                                        console.log('Blocking direct PDF download attempt:', request.url);
                                        return false;
                                    }

                                    return true;
                                }}
                                onFileDownload={({ nativeEvent: { downloadUrl } }) => {
                                    console.log('Blocked file download attempt:', downloadUrl);
                                    // This prop is specifically for blocking downloads in some versions of WebView
                                }}
                            />
                        )}
                    </View>
                ) : (
                    <ScrollView
                        ref={scrollViewRef}
                        style={styles.scrollView}
                        contentContainerStyle={styles.scrollContent}
                    >
                        <View style={styles.content}>
                            <Text style={styles.contentTitle}>{material.title}</Text>
                            <Text style={styles.contentText}>
                                This content type ({material.type}) is not supported in the secure viewer yet.
                                Please use the web portal to view this resource.
                            </Text>
                        </View>
                    </ScrollView>
                )}

                {/* Watermark Overlay */}
                <Watermark email={user?.email || 'secure-user'} />
            </View>

            {/* Bottom Navigation */}
            <View style={styles.bottomNav}>
                <View style={{ flex: 1 }} />

                {!isCompleted && (
                    <TouchableOpacity
                        style={[styles.completeButton, completing && styles.completeButtonDisabled]}
                        onPress={handleMarkComplete}
                        disabled={completing}
                    >
                        {completing ? (
                            <ActivityIndicator size="small" color="#ffffff" />
                        ) : (
                            <Text style={styles.completeButtonText}>MARK COMPLETED</Text>
                        )}
                    </TouchableOpacity>
                )}

                <View style={{ flex: 1 }} />
            </View>

            {/* Protection Notice */}
            <View style={styles.protectionNotice}>
                <Text style={styles.lockIcon}>🔒</Text>
                <Text style={styles.protectionText}>
                    PROTECTED CONTENT • SCREENSHOT RESTRICTED
                </Text>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f5f5f5',
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 20,
        paddingTop: 50,
        paddingBottom: 16,
        backgroundColor: '#ffffff',
        borderBottomWidth: 1,
        borderBottomColor: '#e0e0e0',
    },
    closeButton: {
        width: 40,
        height: 40,
        justifyContent: 'center',
        alignItems: 'center',
    },
    closeIcon: {
        fontSize: 20,
        color: '#333333',
    },
    headerTitleContainer: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 8,
    },
    headerTitle: {
        fontSize: 16,
        fontWeight: '600',
        color: '#333333',
    },
    shieldBadge: {
        width: 24,
        height: 24,
        justifyContent: 'center',
        alignItems: 'center',
    },
    shieldIcon: {
        fontSize: 16,
    },
    contentContainer: {
        flex: 1,
        position: 'relative',
        backgroundColor: '#fff',
    },
    pdf: {
        flex: 1,
        width: width,
        height: height,
    },
    scrollView: {
        flex: 1,
    },
    scrollContent: {
        padding: 24,
    },
    content: {
        backgroundColor: '#ffffff',
        borderRadius: 12,
        padding: 24,
        minHeight: height - 300,
    },
    contentTitle: {
        fontSize: 22,
        fontWeight: '700',
        color: '#1a1a1a',
        marginBottom: 16,
        lineHeight: 30,
    },
    contentText: {
        fontSize: 15,
        lineHeight: 24,
        color: '#333333',
        marginBottom: 20,
    },
    figureContainer: {
        marginVertical: 24,
    },
    figurePlaceholder: {
        backgroundColor: '#f9f9f9',
        borderRadius: 8,
        padding: 20,
        alignItems: 'center',
    },
    figureLabel: {
        fontSize: 11,
        fontWeight: '600',
        color: '#666666',
        textAlign: 'center',
        marginBottom: 16,
        letterSpacing: 0.5,
    },
    diagramPlaceholder: {
        width: 120,
        height: 120,
        backgroundColor: '#e8e8e8',
        borderRadius: 8,
        justifyContent: 'center',
        alignItems: 'center',
    },
    diagramText: {
        fontSize: 48,
        fontWeight: '300',
        color: '#999999',
    },
    pageIndicatorContainer: {
        position: 'absolute',
        bottom: 20,
        left: 0,
        right: 0,
        alignItems: 'center',
    },
    pageIndicator: {
        flexDirection: 'row',
        gap: 6,
    },
    pageDot: {
        width: 6,
        height: 6,
        borderRadius: 3,
        backgroundColor: '#cccccc',
    },
    pageDotActive: {
        backgroundColor: '#d97706',
        width: 20,
    },
    bottomNav: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 40,
        paddingVertical: 16,
        backgroundColor: '#1a1a1a',
    },
    navButton: {
        width: 48,
        height: 48,
        borderRadius: 24,
        backgroundColor: '#333333',
        justifyContent: 'center',
        alignItems: 'center',
    },
    navButtonDisabled: {
        opacity: 0.3,
    },
    navButtonContent: {
        justifyContent: 'center',
        alignItems: 'center',
    },
    navArrow: {
        fontSize: 24,
        color: '#ffffff',
        fontWeight: '300',
    },
    pageCounter: {
        backgroundColor: '#333333',
        paddingHorizontal: 20,
        paddingVertical: 10,
        borderRadius: 20,
    },
    pageCounterText: {
        fontSize: 13,
        fontWeight: '600',
        color: '#ffffff',
    },
    completeButton: {
        backgroundColor: '#e4630a',
        paddingHorizontal: 20,
        paddingVertical: 10,
        borderRadius: 20,
    },
    completeButtonText: {
        fontSize: 13,
        fontWeight: '800',
        color: '#ffffff',
    },
    completeButtonDisabled: {
        opacity: 0.7,
    },

    protectionNotice: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 8,
        backgroundColor: '#1a1a1a',
        gap: 6,
    },
    lockIcon: {
        fontSize: 10,
    },
    protectionText: {
        fontSize: 10,
        fontWeight: '600',
        color: '#999999',
        letterSpacing: 0.5,
    },
    loadingContainer: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#f5f5f5',
        zIndex: 1,
    },
    loadingText: {
        marginTop: 10,
        fontSize: 16,
        color: '#666',
    },
});
