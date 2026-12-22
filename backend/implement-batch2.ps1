
$ErrorActionPreference = "Stop"

# Run from the backend folder
$servicePath = "src/main/java/com/cognitivecare/service/GameSessionService.java"
$controllerPath = "src/main/java/com/cognitivecare/controller/GameSessionController.java"

foreach ($path in @($servicePath, $controllerPath)) {
    if (!(Test-Path $path)) {
        throw "Required file not found: $path. Run this script from the backend folder."
    }
}

$stamp = Get-Date -Format "yyyyMMdd_HHmmss"
$backupDir = "batch2-backup-$stamp"
New-Item -ItemType Directory -Path $backupDir | Out-Null

Copy-Item $servicePath "$backupDir/GameSessionService.java"
Copy-Item $controllerPath "$backupDir/GameSessionController.java"

$utf8 = New-Object System.Text.UTF8Encoding($false)

# -----------------------------
# Update GameSessionService.java
# -----------------------------
$service = [System.IO.File]::ReadAllText((Resolve-Path $servicePath))

if ($service.Contains("public ChallengeResponse startLevel(")) {
    throw "startLevel already exists. No changes made."
}

$levelMethod = @'
    private record Level(
        long id,
        long gameId,
        String gameCode,
        String difficulty,
        int challengeLength,
        int previewSeconds
    ) {}

    @Transactional
    public ChallengeResponse startLevel(
            long userId, String gameCode, int levelNumber) {

        if (levelNumber < 1 || levelNumber > 30) {
            throw fail(HttpStatus.BAD_REQUEST, "Invalid level number");
        }

        if (!Set.of("rangoli-memory", "festival-sequence")
                .contains(gameCode)) {
            throw fail(HttpStatus.BAD_REQUEST,
                "Game engine not yet available");
        }

        Level level = db.query("""
            SELECT gl.id, gl.game_id, g.code AS game_code,
                   gl.difficulty, gl.challenge_length,
                   gl.preview_seconds
            FROM game_levels gl
            JOIN games g ON g.id = gl.game_id
            WHERE g.code = ?
              AND g.enabled = TRUE
              AND gl.level_number = ?
              AND gl.is_active = TRUE
            """,
            (rs, n) -> new Level(
                rs.getLong("id"),
                rs.getLong("game_id"),
                rs.getString("game_code"),
                rs.getString("difficulty"),
                rs.getInt("challenge_length"),
                rs.getInt("preview_seconds")
            ),
            gameCode, levelNumber
        ).stream().findFirst().orElseThrow(
            () -> fail(HttpStatus.NOT_FOUND, "Active level not found")
        );

        db.update("""
            INSERT IGNORE INTO user_game_progress
                (user_id, game_id, current_level, total_xp, total_stars)
            VALUES (?, ?, 1, 0, 0)
            """, userId, level.gameId());

        Integer currentLevel = db.queryForObject("""
            SELECT current_level
            FROM user_game_progress
            WHERE user_id = ? AND game_id = ?
            FOR UPDATE
            """, Integer.class, userId, level.gameId());

        if (currentLevel == null || levelNumber > currentLevel) {
            throw fail(HttpStatus.FORBIDDEN, "Level is locked");
        }

        List<Integer> challenge = new ArrayList<>();
        for (int i = 0; i < level.challengeLength(); i++) {
            challenge.add(random.nextInt(9));
        }

        String encoded = challenge.stream()
            .map(String::valueOf)
            .collect(Collectors.joining(","));

        String uuid = UUID.randomUUID().toString();

        db.update("""
            INSERT INTO game_sessions
                (session_uuid, user_id, game_id, level_id,
                 difficulty, status, challenge)
            VALUES (?, ?, ?, ?, ?, 'STARTED', ?)
            """,
            uuid, userId, level.gameId(), level.id(),
            level.difficulty(), encoded
        );

        return new ChallengeResponse(
            uuid,
            level.gameCode(),
            level.difficulty(),
            challenge,
            level.previewSeconds()
        );
    }

'@

$completeAnchor = "    @Transactional`r`n    public ResultResponse complete("
if (!$service.Contains($completeAnchor)) {
    $completeAnchor = "    @Transactional`n    public ResultResponse complete("
}
if (!$service.Contains($completeAnchor)) {
    throw "Could not locate complete() insertion point. No source changes made."
}

$service = $service.Replace($completeAnchor, $levelMethod + $completeAnchor)
[System.IO.File]::WriteAllText((Resolve-Path $servicePath), $service, $utf8)

# -----------------------------
# Update GameSessionController.java
# -----------------------------
$controller = [System.IO.File]::ReadAllText((Resolve-Path $controllerPath))

if ($controller.Contains("@PostMapping(""/levels/{gameCode}/{levelNumber}"")")) {
    throw "Level endpoint already exists. Restore backup if needed."
}

$endpoint = @'
    @PostMapping("/levels/{gameCode}/{levelNumber}")
    public ResponseEntity<ChallengeResponse> startLevel(
            @AuthenticationPrincipal Jwt jwt,
            @PathVariable String gameCode,
            @PathVariable int levelNumber) {

        return ResponseEntity.status(HttpStatus.CREATED)
            .cacheControl(CacheControl.noStore())
            .body(sessions.startLevel(id(jwt), gameCode, levelNumber));
    }

'@

$controllerAnchor = "    @PostMapping(""/{uuid}/complete"")"
if (!$controller.Contains($controllerAnchor)) {
    throw "Could not locate controller insertion point."
}

$controller = $controller.Replace($controllerAnchor, $endpoint + $controllerAnchor)
[System.IO.File]::WriteAllText((Resolve-Path $controllerPath), $controller, $utf8)

Write-Host ""
Write-Host "Batch 2 code inserted successfully." -ForegroundColor Green
Write-Host "Backup folder: $backupDir"
Write-Host "Next: run Maven tests."
