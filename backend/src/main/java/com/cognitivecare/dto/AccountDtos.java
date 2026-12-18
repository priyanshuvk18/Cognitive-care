package com.cognitivecare.dto;

import jakarta.validation.constraints.*;
import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;

public final class AccountDtos {
    private AccountDtos() {}
    public record Profile(Long id,String fullName,String email,String role,String preferredLanguage,boolean enabled) {}
    public record ProfileUpdate(@Size(min=1,max=150) String fullName,
                                @Pattern(regexp="en|hi|mr|gu|ta|te|kn|ml|bn|pa") String preferredLanguage) {}
    public record PasswordUpdate(@NotBlank @Size(max=72) String currentPassword,
                                 @NotBlank @Size(min=12,max=72) String newPassword) {}
    public record Preferences(BigDecimal fontScale,boolean highContrast,boolean reducedMotion,boolean audioEnabled,String timezone) {}
    public record PreferencesUpdate(@NotNull @DecimalMin("1.00") @DecimalMax("2.00") @Digits(integer=1,fraction=2) BigDecimal fontScale,
                                    @NotNull Boolean highContrast,@NotNull Boolean reducedMotion,
                                    @NotNull Boolean audioEnabled,@NotBlank @Size(max=80) String timezone) {}
    public record Invitation(@NotBlank @Email @Size(max=254) String caregiverEmail) {}
    public record AcceptInvitation(@NotNull @Positive Long invitationId) {}
    public record Link(Long id,Long playerId,String playerName,Long caregiverId,String caregiverName,
                       String status,String scope,Instant invitationExpiresAt,Instant consentedAt,Instant revokedAt) {}
    public record SharedProfile(Long id,String fullName,String preferredLanguage) {}
    public record AccountStatus(@NotNull Boolean enabled) {}
    public record RoleUpdate(@NotBlank @Pattern(regexp="USER|CAREGIVER") String role) {}
    public record AccountPage(List<Profile> items,int page,int size,long total) {}
}