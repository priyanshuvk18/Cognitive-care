-- V7: Activate all remaining cognitive games across all 180 seeded levels.
-- Does not modify any previously applied migration (V1-V6) or existing user data.

UPDATE game_levels gl
JOIN games g ON g.id = gl.game_id
SET gl.is_active = TRUE
WHERE g.code IN (
    'masala-match',
    'tabla-rhythm',
    'village-explorer',
    'bazaar-challenge'
);
