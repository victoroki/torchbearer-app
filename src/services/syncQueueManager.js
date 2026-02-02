import AsyncStorage from '@react-native-async-storage/async-storage';
// Lazy load api to break circular dependency with syncQueueManager
const getApi = () => require('./api').default;

/**
 * Sync Queue Manager
 * Manages offline actions and syncs them when connection is restored
 */

const QUEUE_KEY = '@SyncQueue';

class SyncQueueManager {
    /**
     * Add action to sync queue
     * @param {string} actionType - Type of action (e.g., 'complete_day')
     * @param {object} payload - Action payload
     */
    async enqueue(actionType, payload) {
        try {
            const queue = await this.getQueue();

            const queueItem = {
                id: Date.now().toString(),
                actionType,
                payload,
                retryCount: 0,
                createdAt: new Date().toISOString(),
                error: null
            };

            queue.push(queueItem);
            await AsyncStorage.setItem(QUEUE_KEY, JSON.stringify(queue));

            console.log(`📥 Queued action: ${actionType}`, payload);
            return queueItem.id;
        } catch (error) {
            console.error('Enqueue error:', error);
            return null;
        }
    }

    /**
     * Get all queued items
     */
    async getQueue() {
        try {
            const queue = await AsyncStorage.getItem(QUEUE_KEY);
            return queue ? JSON.parse(queue) : [];
        } catch (error) {
            console.error('Get queue error:', error);
            return [];
        }
    }

    /**
     * Get queue count
     */
    async getQueueCount() {
        const queue = await this.getQueue();
        return queue.length;
    }

    /**
     * Remove item from queue
     */
    async dequeue(itemId) {
        try {
            const queue = await this.getQueue();
            const newQueue = queue.filter(item => item.id !== itemId);
            await AsyncStorage.setItem(QUEUE_KEY, JSON.stringify(newQueue));
            return true;
        } catch (error) {
            console.error('Dequeue error:', error);
            return false;
        }
    }

    /**
     * Update queue item (for retry tracking)
     */
    async updateQueueItem(itemId, updates) {
        try {
            const queue = await this.getQueue();
            const index = queue.findIndex(item => item.id === itemId);

            if (index !== -1) {
                queue[index] = { ...queue[index], ...updates };
                await AsyncStorage.setItem(QUEUE_KEY, JSON.stringify(queue));
                return true;
            }
            return false;
        } catch (error) {
            console.error('Update queue item error:', error);
            return false;
        }
    }

    /**
     * Sync all queued actions
     */
    async syncAll() {
        const queue = await this.getQueue();

        if (queue.length === 0) {
            console.log('✅ Sync queue is empty');
            return { success: 0, failed: 0 };
        }

        console.log(`🔄 Syncing ${queue.length} queued actions...`);

        let successCount = 0;
        let failedCount = 0;

        for (const item of queue) {
            try {
                const result = await this.processQueueItem(item);

                if (result.success) {
                    await this.dequeue(item.id);
                    successCount++;
                    console.log(`✅ Synced: ${item.actionType}`);
                } else {
                    // Increment retry count
                    const newRetryCount = item.retryCount + 1;

                    if (newRetryCount >= 5) {
                        // Max retries reached - remove from queue
                        console.error(`❌ Max retries reached for: ${item.actionType}`);
                        await this.dequeue(item.id);
                        failedCount++;
                    } else {
                        // Update retry count
                        await this.updateQueueItem(item.id, {
                            retryCount: newRetryCount,
                            error: result.error
                        });
                        failedCount++;
                    }
                }
            } catch (error) {
                console.error(`Error processing queue item:`, error);
                failedCount++;
            }
        }

        console.log(`✅ Sync complete: ${successCount} success, ${failedCount} failed`);
        return { success: successCount, failed: failedCount };
    }

    /**
     * Process individual queue item
     * @private
     */
    async processQueueItem(item) {
        try {
            switch (item.actionType) {
                case 'complete_day':
                    return await this.syncCompleteDay(item.payload);

                case 'register_certificate':
                    return await this.syncRegisterCertificate(item.payload);

                default:
                    console.warn(`Unknown action type: ${item.actionType}`);
                    return { success: false, error: 'Unknown action type' };
            }
        } catch (error) {
            return {
                success: false,
                error: error.response?.data?.message || error.message
            };
        }
    }

    /**
     * Sync "complete day" action
     * @private
     */
    async syncCompleteDay(payload) {
        try {
            const response = await getApi().post(
                `/api/training-days/${payload.dayId}/complete`,
                {}
            );

            if (response.data.success) {
                return { success: true };
            } else {
                return {
                    success: false,
                    error: response.data.message || 'Failed to complete day'
                };
            }
        } catch (error) {
            return {
                success: false,
                error: error.response?.data?.message || error.message
            };
        }
    }

    /**
     * Sync "register certificate" action
     * @private
     */
    async syncRegisterCertificate(payload) {
        try {
            const response = await getApi().post('/api/certificates/register', payload);

            if (response.data.success) {
                return { success: true };
            } else {
                return {
                    success: false,
                    error: response.data.message || 'Failed to register certificate'
                };
            }
        } catch (error) {
            return {
                success: false,
                error: error.response?.data?.message || error.message
            };
        }
    }

    /**
     * Clear all queue items
     */
    async clearQueue() {
        try {
            await AsyncStorage.removeItem(QUEUE_KEY);
            console.log('🗑️ Sync queue cleared');
            return true;
        } catch (error) {
            console.error('Clear queue error:', error);
            return false;
        }
    }
}

export const syncQueueManager = new SyncQueueManager();
