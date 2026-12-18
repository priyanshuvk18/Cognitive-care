param([switch]$IncludeAdmin)
$ErrorActionPreference='Stop'
$baseUrl='http://127.0.0.1:8081/api/v1'
$script:passed=0
function Request {
    param([string]$Method,[string]$Path,$Body=$null,[string]$Token='', [int]$Expected=200)
    $argsMap=@{Uri="$baseUrl$Path";Method=$Method;UseBasicParsing=$true;TimeoutSec=20;Headers=@{Accept='application/json'}}
    if($Token){$argsMap.Headers.Authorization="Bearer $Token"}
    if($null -ne $Body){$argsMap.ContentType='application/json';$argsMap.Body=($Body|ConvertTo-Json -Depth 8 -Compress)}
    try {$response=Invoke-WebRequest @argsMap; $actual=[int]$response.StatusCode}
    catch {if(!$_.Exception.Response){throw};$actual=[int]$_.Exception.Response.StatusCode;$response=$null}
    if($actual -ne $Expected){throw "$Method $Path expected $Expected but returned $actual"}
    $script:passed++
    Write-Host "PASS $Method $Path ($actual)" -ForegroundColor Green
    if($response -and $response.Content){return ($response.Content|ConvertFrom-Json)}
}
function Assert-Condition($condition,[string]$message){if(!$condition){throw $message}}
function New-TestAccount([string]$name){
    $address="cc-batch-d-$([guid]::NewGuid().ToString('N'))@example.com"
    $pwd="Test!$([guid]::NewGuid().ToString('N'))"
    $auth=Request POST '/auth/register' @{fullName=$name;email=$address;password=$pwd} '' 201
    Assert-Condition ($auth.user.role -eq 'USER') 'Registration did not assign USER'
    return @{email=$address;password=$pwd;auth=$auth}
}
$player=New-TestAccount 'Batch D test player'
$other=New-TestAccount 'Batch D unrelated user'
$token=$player.auth.accessToken
$me=Request GET '/users/me' $null $token
Assert-Condition ($me.id -eq $player.auth.user.id) 'Incorrect profile'
$me=Request PATCH '/users/me' @{fullName='Batch D updated';preferredLanguage='hi'} $token
Assert-Condition ($me.fullName -eq 'Batch D updated' -and $me.preferredLanguage -eq 'hi') 'Profile update missing'
$null=Request PATCH '/users/me' @{preferredLanguage='xx'} $token 400
$null=Request GET '/users/me' $null '' 401
$null=Request GET '/users/me/preferences' $null $token
$prefs=Request PUT '/users/me/preferences' @{fontScale=1.5;highContrast=$true;reducedMotion=$true;audioEnabled=$false;timezone='Asia/Kolkata'} $token
$stored=Request GET '/users/me/preferences' $null $token
Assert-Condition ($stored.highContrast -and $stored.fontScale -eq 1.5 -and !$stored.audioEnabled) 'Preferences did not persist'
$null=Request PUT '/users/me/preferences' @{fontScale=3;highContrast=$true;reducedMotion=$true;audioEnabled=$false;timezone='Asia/Kolkata'} $token 400
$null=Request GET '/admin/users' $null $token 403
$null=Request GET '/caregivers/users' $null $token 403
$null=Request POST '/caregivers/invitations' @{caregiverEmail=$other.email} $token 400
$newPassword="New!$([guid]::NewGuid().ToString('N'))"
$null=Request PUT '/users/me/password' @{currentPassword='WrongPassword123!';newPassword=$newPassword} $token 401
$null=Request PUT '/users/me/password' @{currentPassword=$player.password;newPassword=$newPassword} $token 204
$null=Request GET '/users/me' $null $token 401
$null=Request POST '/auth/refresh' @{refreshToken=$player.auth.refreshToken} '' 401
$null=Request POST '/auth/login' @{email=$player.email;password=$player.password} '' 401
$player.auth=Request POST '/auth/login' @{email=$player.email;password=$newPassword}
$player.password=$newPassword
$token=$player.auth.accessToken
$null=Request GET '/users/me' $null $token
if($IncludeAdmin){
    $adminEmail=Read-Host 'Email of an existing administrator (local dev only)'
    $secure=Read-Host 'Administrator password' -AsSecureString
    $adminPassword=[System.Net.NetworkCredential]::new('',$secure).Password
    try {$admin=Request POST '/auth/login' @{email=$adminEmail;password=$adminPassword}}
    finally {Remove-Variable adminPassword,secure -ErrorAction SilentlyContinue}
    Assert-Condition ($admin.user.role -eq 'ADMIN') 'The account is not an administrator'
    $adminToken=$admin.accessToken
    $null=Request GET '/admin/users?page=0&size=5' $null $adminToken
    $care=New-TestAccount 'Batch D caregiver'
    $careId=$care.auth.user.id
    $oldCareToken=$care.auth.accessToken
    $null=Request PATCH "/admin/users/$careId/role" @{role='CAREGIVER'} $adminToken
    $null=Request GET '/users/me' $null $oldCareToken 401
    $care.auth=Request POST '/auth/login' @{email=$care.email;password=$care.password}
    $careToken=$care.auth.accessToken
    $playerId=$player.auth.user.id
    $null=Request GET "/caregivers/users/$playerId" $null $careToken 404
    $inv=Request POST '/caregivers/invitations' @{caregiverEmail=$care.email} $token 201
    Assert-Condition ($inv.status -eq 'PENDING') 'Invitation should be pending'
    $null=Request GET "/caregivers/users/$playerId" $null $careToken 404
    $null=Request POST '/caregivers/invitations/accept' @{invitationId=$inv.id} $other.auth.accessToken 403
    $null=Request DELETE "/caregivers/links/$($inv.id)" $null $other.auth.accessToken 404
    $accepted=Request POST '/caregivers/invitations/accept' @{invitationId=$inv.id} $careToken
    Assert-Condition ($accepted.status -eq 'ACTIVE') 'Invitation not activated'
    $shared=Request GET "/caregivers/users/$playerId" $null $careToken
    Assert-Condition ($shared.id -eq $playerId -and !$shared.email) 'Incorrect or excessive shared profile data'
    $null=Request DELETE "/caregivers/links/$($inv.id)" $null $token 204
    $null=Request GET "/caregivers/users/$playerId" $null $careToken 404
    $null=Request PATCH "/admin/users/$careId/status" @{enabled=$false} $adminToken
    $null=Request GET '/users/me' $null $careToken 401
    $null=Request POST '/auth/login' @{email=$care.email;password=$care.password} '' 401
    $null=Request PATCH "/admin/users/$careId/status" @{enabled=$true} $adminToken
    $null=Request PATCH "/admin/users/$careId/role" @{role='USER'} $adminToken
    $null=Request POST '/auth/logout' @{refreshToken=$admin.refreshToken} '' 204
    Write-Host 'Admin and caregiver positive/negative scenarios executed.' -ForegroundColor Green
}else{
    Write-Host 'Admin and positive caregiver scenarios not run; use -IncludeAdmin after provisioning an admin.' -ForegroundColor Yellow
}
$null=Request POST '/auth/logout' @{refreshToken=$player.auth.refreshToken} '' 204
$null=Request POST '/auth/logout' @{refreshToken=$other.auth.refreshToken} '' 204
Write-Host "BATCH D: $script:passed HTTP status checks passed (+ response assertions)" -ForegroundColor Green
Write-Host 'Synthetic example.com test accounts are retained in the local database; no real data deleted.'