import db from './db.js';

export async function getUserEntitledStories(adultUserId: string): Promise<string[]> {
    try {
        // Query SQLite to find stories for this adultUserId
        // Stories are linked via the user_entitlements table, 
        // which links to commercial_products, which links to stories.
        const stories = db.prepare(`
            SELECT DISTINCT ue.story_id
            FROM user_entitlements ue
            JOIN commercial_products cp ON ue.commercial_product_id = cp.id
            WHERE ue.adult_user_id = ? AND ue.status = 'active'
              AND (ue.story_id IS NOT NULL OR cp.story_id IS NOT NULL)
        `).all(adultUserId) as { story_id: string }[];
        
        return stories.map(s => s.story_id);
    } catch (error) {
        console.error("Error fetching entitlements from SQLite:", error);
        return [];
    }
}
